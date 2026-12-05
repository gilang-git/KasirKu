import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { SEED_PRODUCTS, type Product } from './catalog';
import { isSameDay } from './format';
import { notifyTransaction } from './notifications';
import { removePhoto } from './proof-storage';

export type User = { id: string; name: string; username: string };
type Account = User & { salt: string; hash: string };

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

type Settings = { storeName: string; trxCounter: number };
type AuthResult = { ok: true } | { ok: false; error: string };

type Store = {
  ready: boolean;
  loadError: boolean;
  reload: () => void;
  saveFailed: boolean;
  user: User | null;
  login: (username: string, password: string) => Promise<AuthResult>;
  register: (name: string, username: string, password: string) => Promise<AuthResult>;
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
};

const KEYS = {
  accounts: 'kasirku/accounts',
  session: 'kasirku/session',
  products: 'kasirku/products',
  cart: 'kasirku/cart',
  transactions: 'kasirku/transactions',
  settings: 'kasirku/settings',
} as const;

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
    AsyncStorage.multiGet(Object.values(KEYS))
      .then((pairs) => {
        if (cancelled) return;
        const data = Object.fromEntries(pairs.map(([k, v]) => [k, v ? JSON.parse(v) : null]));
        const savedAccounts: Account[] = data[KEYS.accounts] ?? [];
        setAccounts(savedAccounts);
        const session = savedAccounts.find((a) => a.id === data[KEYS.session]);
        setUser(session ? { id: session.id, name: session.name, username: session.username } : null);
        setProducts(data[KEYS.products] ?? SEED_PRODUCTS);
        setCart(data[KEYS.cart] ?? []);
        setTransactions(data[KEYS.transactions] ?? []);
        setSettings({ ...DEFAULT_SETTINGS, ...data[KEYS.settings] });
        setReady(true);
      })
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const persist = useCallback((key: string, value: unknown) => {
    const write = value === null ? AsyncStorage.removeItem(key) : AsyncStorage.setItem(key, JSON.stringify(value));
    write.then(() => setSaveFailed(false)).catch(() => setSaveFailed(true));
  }, []);

  useEffect(() => {
    if (ready) persist(KEYS.products, products);
  }, [ready, products, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.cart, cart);
  }, [ready, cart, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.transactions, transactions);
  }, [ready, transactions, persist]);
  useEffect(() => {
    if (ready) persist(KEYS.settings, settings);
  }, [ready, settings, persist]);

  const login = useCallback<Store['login']>(
    async (username, password) => {
      const account = accounts.find((a) => a.username === normalize(username));
      if (!account || (await hashPassword(account.salt, password)) !== account.hash)
        return { ok: false, error: 'Nomor telepon/username atau password salah.' };
      persist(KEYS.session, account.id);
      setUser({ id: account.id, name: account.name, username: account.username });
      return { ok: true };
    },
    [accounts, persist],
  );

  const register = useCallback<Store['register']>(
    async (name, username, password) => {
      const handle = normalize(username);
      if (accounts.some((a) => a.username === handle))
        return { ok: false, error: 'Nomor telepon/username ini sudah terdaftar. Silakan masuk.' };
      const salt = newId();
      const account: Account = { id: newId(), name: name.trim(), username: handle, salt, hash: await hashPassword(salt, password) };
      const next = [...accounts, account];
      setAccounts(next);
      persist(KEYS.accounts, next);
      persist(KEYS.session, account.id);
      setUser({ id: account.id, name: account.name, username: account.username });
      return { ok: true };
    },
    [accounts, persist],
  );

  const logout = useCallback(() => {
    persist(KEYS.session, null);
    setUser(null);
  }, [persist]);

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
    login,
    register,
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
  };

  return <StoreContext value={value}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore harus dipakai di dalam StoreProvider');
  return store;
}
