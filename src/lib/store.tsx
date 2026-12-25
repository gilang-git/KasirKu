import * as Crypto from 'expo-crypto';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { SEED_PRODUCTS, type Product } from './catalog';
import type { BackupData } from './backup';
import * as db from './db';
import { isSameDay } from './format';
import { notifyTransaction } from './notifications';
import { removePhoto } from './proof-storage';

export type Role = 'admin' | 'kasir';
export type User = { id: string; name: string; username: string; role: Role };
export type Account = User & { salt: string; hash: string };

export type CartItem = { productId: string; qty: number };
export type CartLine = { product: Product; qty: number; subtotal: number };

export type PaymentMethod = 'tunai' | 'qris';
export type TransactionItem = { productId: string; name: string; price: number; qty: number };
export type Transaction = {
  id: string;
  number: string;
  createdAt: string;
  method: PaymentMethod;
  items: TransactionItem[];
  total: number;
  proofUri?: string;
  cashier: string;
};

export type Settings = { storeName: string; trxCounter: number };
type AuthResult = { ok: true } | { ok: false; error: string };

type Store = {
  ready: boolean;
  loadError: boolean;
  reload: () => void;
  saveFailed: boolean;
  user: User | null;
  users: User[];
  login: (username: string, password: string, role?: Role) => Promise<AuthResult>;
  register: (name: string, username: string, password: string) => Promise<AuthResult>;
  addUser: (input: { name: string; username: string; password: string; role: Role }) => Promise<AuthResult>;
  setUserRole: (id: string, role: Role) => AuthResult;
  deleteUser: (id: string) => AuthResult;
  logout: () => void;
  settings: Settings;
  setStoreName: (name: string) => void;
  products: Product[];
  saveProduct: (product: Omit<Product, 'id'> & { id?: string }) => void;
  deleteProduct: (id: string) => void;
  cart: CartItem[];
  cartLines: CartLine[];
  cartTotal: number;
  cartCount: number;
  qtyInCart: (productId: string) => number;
  addToCart: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  transactions: Transaction[];
  todayTotal: number;
  checkout: (method: PaymentMethod, proofUri?: string) => Transaction;
  clearTransactions: () => void;
  draftProof: string | null;
  setDraftProof: (uri: string | null) => void;
  exportBackup: () => BackupData;
  restoreBackup: (data: BackupData) => void;
};

const DEFAULT_SETTINGS: Settings = { storeName: 'Toko Saya', trxCounter: 0 };

const StoreContext = createContext<Store | null>(null);

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const hashPassword = (salt: string, password: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
const normalize = (username: string) => username.trim().toLowerCase();

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [draftProof, setDraftProof] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    db.loadSnapshot()
      .then((data) => {
        if (cancelled) return;
        setAccounts(data.accounts);
        const session = data.accounts.find((a) => a.id === data.sessionId);
        setUser(session ? { id: session.id, name: session.name, username: session.username, role: session.role } : null);
        setProducts(data.products);
        setCart(data.cart);
        setTransactions(data.transactions);
        setSettings(data.settings);
        setReady(true);
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const track = useCallback((write: Promise<void>) => {
    write.then(() => setSaveFailed(false)).catch(() => setSaveFailed(true));
  }, []);

  useEffect(() => {
    if (ready) track(db.saveProducts(products));
  }, [ready, products, track]);
  useEffect(() => {
    if (ready) track(db.saveCart(cart));
  }, [ready, cart, track]);
  useEffect(() => {
    if (ready) track(db.saveTransactions(transactions));
  }, [ready, transactions, track]);
  useEffect(() => {
    if (ready) track(db.saveSettings(settings));
  }, [ready, settings, track]);

  const login = useCallback<Store['login']>(
    async (username, password, role) => {
      const account = accounts.find((a) => a.username === normalize(username));
      if (!account || (await hashPassword(account.salt, password)) !== account.hash)
        return { ok: false, error: 'Nomor telepon/username atau password salah.' };
      if (role && account.role !== role)
        return {
          ok: false,
          error: role === 'admin' ? 'Akun ini bukan akun admin.' : 'Akun ini bukan akun user/kasir.',
        };
      track(db.saveSession(account.id));
      setUser({ id: account.id, name: account.name, username: account.username, role: account.role });
      return { ok: true };
    },
    [accounts, track],
  );

  const validateNewUser = useCallback(
    (name: string, username: string, password: string): string | null => {
      if (!name.trim()) return 'Isi nama pengguna dulu.';
      if (normalize(username).length < 3) return 'Nomor telepon/username minimal 3 karakter.';
      if (password.length < 6) return 'Password minimal 6 karakter.';
      if (accounts.some((a) => a.username === normalize(username))) return 'Nomor telepon/username ini sudah terdaftar.';
      return null;
    },
    [accounts],
  );

  const register = useCallback<Store['register']>(
    async (name, username, password) => {
      const error = validateNewUser(name, username, password);
      if (error) return { ok: false, error };
      const salt = newId();
      const account: Account = {
        id: newId(),
        name: name.trim(),
        username: normalize(username),
        role: accounts.length === 0 ? 'admin' : 'kasir',
        salt,
        hash: await hashPassword(salt, password),
      };
      const next = [...accounts, account];
      setAccounts(next);
      track(db.insertAccount(account));
      track(db.saveSession(account.id));
      setUser({ id: account.id, name: account.name, username: account.username, role: account.role });
      return { ok: true };
    },
    [validateNewUser, accounts, track],
  );

  const addUser = useCallback<Store['addUser']>(
    async ({ name, username, password, role }) => {
      if (user?.role !== 'admin') return { ok: false, error: 'Hanya admin yang bisa menambah pengguna.' };
      const error = validateNewUser(name, username, password);
      if (error) return { ok: false, error };
      const salt = newId();
      const account: Account = {
        id: newId(),
        name: name.trim(),
        username: normalize(username),
        role,
        salt,
        hash: await hashPassword(salt, password),
      };
      const next = [...accounts, account];
      setAccounts(next);
      track(db.insertAccount(account));
      return { ok: true };
    },
    [validateNewUser, accounts, track, user],
  );

  const setUserRole = useCallback<Store['setUserRole']>(
    (id, role) => {
      if (user?.role !== 'admin') return { ok: false, error: 'Hanya admin yang bisa mengubah peran pengguna.' };
      const target = accounts.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Pengguna tidak ditemukan.' };
      if (target.role === role) return { ok: true };
      if (target.role === 'admin' && role === 'kasir' && accounts.filter((a) => a.role === 'admin').length <= 1)
        return { ok: false, error: 'Toko harus punya minimal satu admin. Jadikan pengguna lain admin dulu.' };
      const next = accounts.map((a) => (a.id === id ? { ...a, role } : a));
      setAccounts(next);
      track(db.updateUserRole(id, role));
      if (user?.id === id) setUser({ ...user, role });
      return { ok: true };
    },
    [accounts, track, user],
  );

  const deleteUser = useCallback<Store['deleteUser']>(
    (id) => {
      if (user?.role !== 'admin') return { ok: false, error: 'Hanya admin yang bisa menghapus pengguna.' };
      const target = accounts.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Pengguna tidak ditemukan.' };
      if (user?.id === id) return { ok: false, error: 'Anda tidak bisa menghapus akun yang sedang dipakai.' };
      if (target.role === 'admin' && accounts.filter((a) => a.role === 'admin').length <= 1)
        return { ok: false, error: 'Toko harus punya minimal satu admin.' };
      const next = accounts.filter((a) => a.id !== id);
      setAccounts(next);
      track(db.deleteAccountRow(id));
      return { ok: true };
    },
    [accounts, track, user],
  );

  const logout = useCallback(() => {
    track(db.saveSession(null));
    setUser(null);
  }, [track]);

  const setStoreName = useCallback((storeName: string) => setSettings((s) => ({ ...s, storeName })), []);

  const saveProduct = useCallback<Store['saveProduct']>((product) => {
    setProducts((list) =>
      product.id
        ? list.map((p) => (p.id === product.id ? { ...p, ...product, id: p.id } : p))
        : [...list, { ...product, id: newId() }],
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((list) => list.filter((p) => p.id !== id));
    setCart((list) => list.filter((c) => c.productId !== id));
  }, []);

  const addToCart = useCallback((productId: string) => {
    setCart((list) =>
      list.some((c) => c.productId === productId)
        ? list.map((c) => (c.productId === productId ? { ...c, qty: Math.min(c.qty + 1, 999) } : c))
        : [...list, { productId, qty: 1 }],
    );
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setCart((list) =>
      qty <= 0
        ? list.filter((c) => c.productId !== productId)
        : list.map((c) => (c.productId === productId ? { ...c, qty: Math.min(qty, 999) } : c)),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartLines = useMemo(
    () =>
      cart.flatMap((item) => {
        const product = products.find((p) => p.id === item.productId);
        return product ? [{ product, qty: item.qty, subtotal: product.price * item.qty }] : [];
      }),
    [cart, products],
  );
  const cartTotal = useMemo(() => cartLines.reduce((sum, l) => sum + l.subtotal, 0), [cartLines]);
  const cartCount = useMemo(() => cartLines.reduce((sum, l) => sum + l.qty, 0), [cartLines]);
  const qtyInCart = useCallback((productId: string) => cart.find((c) => c.productId === productId)?.qty ?? 0, [cart]);

  const checkout = useCallback<Store['checkout']>(
    (method, proofUri) => {
      const counter = settings.trxCounter + 1;
      const transaction: Transaction = {
        id: newId(),
        number: `TRX-${String(counter).padStart(6, '0')}`,
        createdAt: new Date().toISOString(),
        method,
        items: cartLines.map((l) => ({ productId: l.product.id, name: l.product.name, price: l.product.price, qty: l.qty })),
        total: cartTotal,
        proofUri,
        cashier: user?.name ?? '',
      };
      setSettings((s) => ({ ...s, trxCounter: counter }));
      setTransactions((list) => [transaction, ...list]);
      setCart([]);
      setDraftProof(null);
      notifyTransaction(transaction);
      return transaction;
    },
    [cartLines, cartTotal, user, settings.trxCounter],
  );

  const clearTransactions = useCallback(() => {
    setTransactions((list) => {
      list.forEach((t) => removePhoto(t.proofUri));
      return [];
    });
  }, []);

  const exportBackup = useCallback<Store['exportBackup']>(
    () => ({
      app: 'kasirku',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      products,
      transactions,
    }),
    [settings, products, transactions],
  );

  const restoreBackup = useCallback<Store['restoreBackup']>(
    (data) => {
      const keptProofs = new Set(data.transactions.map((t) => t.proofUri).filter(Boolean));
      transactions.forEach((t) => {
        if (t.proofUri && !keptProofs.has(t.proofUri)) removePhoto(t.proofUri);
      });
      const maxNumber = data.transactions.reduce((max, t) => {
        const match = /^TRX-(\d+)$/.exec(t.number);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 0);
      setProducts(data.products);
      setTransactions(data.transactions);
      setSettings({ ...data.settings, trxCounter: Math.max(data.settings.trxCounter, maxNumber) });
      setCart([]);
      setDraftProof(null);
    },
    [transactions],
  );

  const users = useMemo<User[]>(
    () => accounts.map(({ id, name, username, role }) => ({ id, name, username, role })),
    [accounts],
  );

  const todayTotal = useMemo(() => {
    const now = new Date();
    return transactions.reduce((sum, t) => (isSameDay(new Date(t.createdAt), now) ? sum + t.total : sum), 0);
  }, [transactions]);

  const reload = useCallback(() => {
    setLoadError(false);
    setAttempt((n) => n + 1);
  }, []);

  const value: Store = {
    ready,
    loadError,
    reload,
    saveFailed,
    user,
    users,
    login,
    register,
    addUser,
    setUserRole,
    deleteUser,
    logout,
    settings,
    setStoreName,
    products,
    saveProduct,
    deleteProduct,
    cart,
    cartLines,
    cartTotal,
    cartCount,
    qtyInCart,
    addToCart,
    setQty,
    clearCart,
    transactions,
    todayTotal,
    checkout,
    clearTransactions,
    draftProof,
    setDraftProof,
    exportBackup,
    restoreBackup,
  };

  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore harus dipakai di dalam StoreProvider');
  return store;
}
