import AsyncStorage from '@react-native-async-storage/async-storage';

import { SEED_PRODUCTS, type Product } from './catalog';
import type { Account, CartItem, Role, Settings, Transaction } from './store';
import { LEGACY_KEYS } from './db-legacy-keys';

export type StoreSnapshot = {
  accounts: Account[];
  sessionId: string | null;
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  settings: Settings;
};

let writeQueue: Promise<unknown> = Promise.resolve();

function enqueue(task: () => Promise<void>): Promise<void> {
  const run = writeQueue.then(task, task);
  writeQueue = run.catch(() => undefined);
  return run;
}

function parseJson<T>(raw: string | null): T | null {
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function loadWebSnapshot(): Promise<StoreSnapshot> {
  const pairs = await AsyncStorage.multiGet(Object.values(LEGACY_KEYS));
  const data = Object.fromEntries(pairs) as Record<string, string | null>;
  const accounts = parseJson<Account[]>(data[LEGACY_KEYS.accounts]) ?? [];
  const sessionId = parseJson<string>(data[LEGACY_KEYS.session]);
  const products = parseJson<Product[]>(data[LEGACY_KEYS.products]) ?? SEED_PRODUCTS;
  const cart = parseJson<CartItem[]>(data[LEGACY_KEYS.cart]) ?? [];
  const transactions = parseJson<Transaction[]>(data[LEGACY_KEYS.transactions]) ?? [];
  const storedSettings = parseJson<Partial<Settings>>(data[LEGACY_KEYS.settings]);
  const counter = storedSettings?.trxCounter;

  return {
    accounts,
    sessionId,
    products,
    cart,
    transactions,
    settings: {
      storeName: storedSettings?.storeName?.trim() || 'Toko Saya',
      trxCounter: typeof counter === 'number' && Number.isFinite(counter) ? Math.max(0, Math.floor(counter)) : 0,
    },
  };
}

export function loadSnapshot(): Promise<StoreSnapshot> {
  return loadWebSnapshot();
}

export function saveProducts(products: Product[]): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(LEGACY_KEYS.products, JSON.stringify(products)));
}

export function saveCart(cart: CartItem[]): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(LEGACY_KEYS.cart, JSON.stringify(cart)));
}

export function saveTransactions(transactions: Transaction[]): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(LEGACY_KEYS.transactions, JSON.stringify(transactions)));
}

export function saveSettings(settings: Settings): Promise<void> {
  return enqueue(() => AsyncStorage.setItem(LEGACY_KEYS.settings, JSON.stringify(settings)));
}

export function saveSession(id: string | null): Promise<void> {
  return enqueue(async () => {
    if (id) await AsyncStorage.setItem(LEGACY_KEYS.session, JSON.stringify(id));
    else await AsyncStorage.removeItem(LEGACY_KEYS.session);
  });
}

export function insertAccount(account: Account): Promise<void> {
  return enqueue(async () => {
    const accounts = (await loadWebSnapshot()).accounts;
    await AsyncStorage.setItem(LEGACY_KEYS.accounts, JSON.stringify([...accounts, account]));
  });
}

export function updateUserRole(id: string, role: Role): Promise<void> {
  return enqueue(async () => {
    const accounts = (await loadWebSnapshot()).accounts.map((account) =>
      account.id === id ? { ...account, role } : account,
    );
    await AsyncStorage.setItem(LEGACY_KEYS.accounts, JSON.stringify(accounts));
  });
}

export function deleteAccountRow(id: string): Promise<void> {
  return enqueue(async () => {
    const accounts = (await loadWebSnapshot()).accounts.filter((account) => account.id !== id);
    await AsyncStorage.setItem(LEGACY_KEYS.accounts, JSON.stringify(accounts));
  });
}
