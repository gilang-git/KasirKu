import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';
import { SEED_PRODUCTS, type IconName, type Product } from './catalog';
import type { Account, CartItem, Role, Settings, Transaction } from './store';
import { LEGACY_KEYS } from './db-legacy-keys';

const DB_NAME = 'kasirku.db';
const SCHEMA_VERSION = 1;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'kasir')),
  salt TEXT NOT NULL,
  hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  category_id TEXT NOT NULL,
  icon TEXT,
  image TEXT,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cart_items (
  product_id TEXT PRIMARY KEY NOT NULL,
  qty INTEGER NOT NULL,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY NOT NULL,
  number TEXT NOT NULL,
  created_at TEXT NOT NULL,
  method TEXT NOT NULL CHECK (method IN ('tunai', 'qris')),
  total INTEGER NOT NULL,
  proof_uri TEXT,
  cashier TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transaction_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transaction_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_transaction_items_transaction ON transaction_items (transaction_id);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
`;

export type StoreSnapshot = {
  accounts: Account[];
  sessionId: string | null;
  products: Product[];
  cart: CartItem[];
  transactions: Transaction[];
  settings: Settings;
};

type UserRow = { id: string; name: string; username: string; role: string; salt: string; hash: string };
type ProductRow = {
  id: string;
  name: string;
  price: number;
  category_id: string;
  icon: string | null;
  image: string | null;
};
type CartRow = { product_id: string; qty: number };
type TransactionRow = {
  id: string;
  number: string;
  created_at: string;
  method: string;
  total: number;
  proof_uri: string | null;
  cashier: string;
};
type TransactionItemRow = {
  transaction_id: string;
  product_id: string;
  name: string;
  price: number;
  qty: number;
};
type SettingRow = { key: string; value: string };

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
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

function normalizeRole(role: unknown, index: number): Role {
  return role === 'admin' || role === 'kasir' ? role : index === 0 ? 'admin' : 'kasir';
}

async function insertTransactionRow(db: SQLite.SQLiteDatabase, trx: Transaction) {
  await db.runAsync(
    'INSERT OR REPLACE INTO transactions (id, number, created_at, method, total, proof_uri, cashier) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [trx.id, trx.number, trx.createdAt, trx.method, trx.total, trx.proofUri ?? null, trx.cashier],
  );
  for (const item of trx.items) {
    await db.runAsync(
      'INSERT INTO transaction_items (transaction_id, product_id, name, price, qty) VALUES (?, ?, ?, ?, ?)',
      [trx.id, item.productId, item.name, item.price, item.qty],
    );
  }
}

async function migrateLegacyStorage(db: SQLite.SQLiteDatabase) {
  const marker = await db.getFirstAsync<{ value: string }>("SELECT value FROM settings WHERE key = 'legacy_migrated'");
  if (marker) return;

  let pairs: readonly (readonly [string, string | null])[] = [];
  try {
    pairs = await AsyncStorage.multiGet(Object.values(LEGACY_KEYS));
  } catch {
    pairs = [];
  }
  const data = Object.fromEntries(pairs) as Record<string, string | null>;
  const hasLegacy = Object.values(LEGACY_KEYS).some((key) => data[key] != null);

  if (hasLegacy) {
    const rawAccounts = parseJson<
      { id?: unknown; name?: unknown; username?: unknown; role?: unknown; salt?: unknown; hash?: unknown }[]
    >(data[LEGACY_KEYS.accounts]);
    const accounts: Account[] =
      (Array.isArray(rawAccounts) ? rawAccounts : []).flatMap((value, index) => {
        if (
          !value ||
          typeof value.id !== 'string' ||
          typeof value.name !== 'string' ||
          typeof value.username !== 'string' ||
          typeof value.salt !== 'string' ||
          typeof value.hash !== 'string'
        )
          return [];
        return [
          {
            id: value.id,
            name: value.name,
            username: value.username,
            role: normalizeRole(value.role, index),
            salt: value.salt,
            hash: value.hash,
          },
        ];
      });

    const rawProducts = parseJson<Product[]>(data[LEGACY_KEYS.products]);
    const products = Array.isArray(rawProducts)
      ? rawProducts.filter(
          (p) =>
            p &&
            typeof p.id === 'string' &&
            typeof p.name === 'string' &&
            typeof p.price === 'number' &&
            Number.isFinite(p.price),
        )
      : null;

    const rawCart = parseJson<CartItem[]>(data[LEGACY_KEYS.cart]);
    const cart = Array.isArray(rawCart)
      ? rawCart.filter((c) => c && typeof c.productId === 'string' && typeof c.qty === 'number')
      : [];

    const rawTransactions = parseJson<Transaction[]>(data[LEGACY_KEYS.transactions]);
    const transactions = Array.isArray(rawTransactions)
      ? rawTransactions.filter(
          (t) =>
            t &&
            typeof t.id === 'string' &&
            typeof t.number === 'string' &&
            typeof t.createdAt === 'string' &&
            (t.method === 'tunai' || t.method === 'qris') &&
            typeof t.total === 'number' &&
            Array.isArray(t.items),
        )
      : [];

    const rawSettings = parseJson<{ storeName?: unknown; trxCounter?: unknown }>(data[LEGACY_KEYS.settings]);
    const sessionId = parseJson<unknown>(data[LEGACY_KEYS.session]);

    await db.withTransactionAsync(async () => {
      for (const account of accounts) {
        await db.runAsync(
          'INSERT OR IGNORE INTO users (id, name, username, role, salt, hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [account.id, account.name, account.username, account.role, account.salt, account.hash, Date.now()],
        );
      }

      if (products) {
        for (const [index, product] of products.entries()) {
          await db.runAsync(
            'INSERT OR REPLACE INTO products (id, name, price, category_id, icon, image, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [
              product.id,
              product.name,
              product.price,
              typeof product.categoryId === 'string' ? product.categoryId : 'lainnya',
              product.icon ?? null,
              product.image ?? null,
              index,
            ],
          );
        }
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('products_initialized', '1')");
      }

      for (const [index, item] of cart.entries()) {
        await db.runAsync('INSERT OR REPLACE INTO cart_items (product_id, qty, position) VALUES (?, ?, ?)', [
          item.productId,
          item.qty,
          index,
        ]);
      }

      for (const trx of transactions) {
        const items = trx.items.filter(
          (item) => item && typeof item.productId === 'string' && typeof item.name === 'string' && typeof item.qty === 'number',
        );
        await insertTransactionRow(db, {
          ...trx,
          cashier: typeof trx.cashier === 'string' ? trx.cashier : '',
          items: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            price: typeof item.price === 'number' ? item.price : 0,
            qty: item.qty,
          })),
        });
      }

      if (rawSettings && typeof rawSettings.storeName === 'string' && rawSettings.storeName.trim())
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('storeName', ?)", [
          rawSettings.storeName,
        ]);
      if (rawSettings && typeof rawSettings.trxCounter === 'number' && Number.isFinite(rawSettings.trxCounter))
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('trxCounter', ?)", [
          String(rawSettings.trxCounter),
        ]);
      if (typeof sessionId === 'string' && accounts.some((a) => a.id === sessionId))
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('session', ?)", [sessionId]);
    });

    try {
      await AsyncStorage.multiRemove(Object.values(LEGACY_KEYS));
    } catch {}
  }

  await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('legacy_migrated', '1')");
}

async function initDatabase() {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if ((versionRow?.user_version ?? 0) < SCHEMA_VERSION) {
    await db.execAsync(SCHEMA_SQL);
    await db.execAsync(`PRAGMA user_version = ${SCHEMA_VERSION};`);
  }

  await migrateLegacyStorage(db);
  return db;
}

function getDb() {
  if (!dbPromise) {
    dbPromise = initDatabase().catch((error) => {
      dbPromise = null;
      throw error;
    });
  }
  return dbPromise;
}

export async function loadSnapshot(): Promise<StoreSnapshot> {
  const db = await getDb();
  const userRows = await db.getAllAsync<UserRow>('SELECT id, name, username, role, salt, hash FROM users ORDER BY rowid ASC');
  const productRows = await db.getAllAsync<ProductRow>(
    'SELECT id, name, price, category_id, icon, image FROM products ORDER BY position ASC',
  );
  const cartRows = await db.getAllAsync<CartRow>('SELECT product_id, qty FROM cart_items ORDER BY position ASC');
  const transactionRows = await db.getAllAsync<TransactionRow>(
    'SELECT id, number, created_at, method, total, proof_uri, cashier FROM transactions ORDER BY rowid ASC',
  );
  const itemRows = await db.getAllAsync<TransactionItemRow>(
    'SELECT transaction_id, product_id, name, price, qty FROM transaction_items ORDER BY id ASC',
  );
  const settingRows = await db.getAllAsync<SettingRow>('SELECT key, value FROM settings');
  const settingsMap = new Map(settingRows.map((row) => [row.key, row.value]));

  const accounts: Account[] = userRows.map((row, index) => ({
    id: row.id,
    name: row.name,
    username: row.username,
    role: normalizeRole(row.role, index),
    salt: row.salt,
    hash: row.hash,
  }));

  const products: Product[] = settingsMap.get('products_initialized')
    ? productRows.map((row) => ({
        id: row.id,
        name: row.name,
        price: row.price,
        categoryId: row.category_id,
        icon: row.icon ? (row.icon as IconName) : undefined,
        image: row.image ?? undefined,
      }))
    : SEED_PRODUCTS;

  const cart: CartItem[] = cartRows.map((row) => ({ productId: row.product_id, qty: row.qty }));

  const itemsByTransaction = new Map<string, Transaction['items']>();
  for (const row of itemRows) {
    const list = itemsByTransaction.get(row.transaction_id) ?? [];
    list.push({ productId: row.product_id, name: row.name, price: row.price, qty: row.qty });
    itemsByTransaction.set(row.transaction_id, list);
  }
  const transactions: Transaction[] = transactionRows.map((row) => ({
    id: row.id,
    number: row.number,
    createdAt: row.created_at,
    method: row.method === 'qris' ? 'qris' : 'tunai',
    items: itemsByTransaction.get(row.id) ?? [],
    total: row.total,
    proofUri: row.proof_uri ?? undefined,
    cashier: row.cashier,
  }));

  const storedName = settingsMap.get('storeName');
  const storedCounter = Number(settingsMap.get('trxCounter') ?? '0');
  const settings: Settings = {
    storeName: storedName && storedName.trim() ? storedName : 'Toko Saya',
    trxCounter: Number.isFinite(storedCounter) && storedCounter > 0 ? Math.floor(storedCounter) : 0,
  };
  const sessionId = settingsMap.get('session') ?? null;

  return { accounts, sessionId, products, cart, transactions, settings };
}

export function saveProducts(products: Product[]): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM products');
      for (const [index, product] of products.entries()) {
        await db.runAsync(
          'INSERT INTO products (id, name, price, category_id, icon, image, position) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [product.id, product.name, product.price, product.categoryId, product.icon ?? null, product.image ?? null, index],
        );
      }
      await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('products_initialized', '1')");
    });
  });
}

export function saveCart(cart: CartItem[]): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM cart_items');
      for (const [index, item] of cart.entries()) {
        await db.runAsync('INSERT INTO cart_items (product_id, qty, position) VALUES (?, ?, ?)', [
          item.productId,
          item.qty,
          index,
        ]);
      }
    });
  });
}

export function saveTransactions(transactions: Transaction[]): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM transaction_items');
      await db.runAsync('DELETE FROM transactions');
      for (const trx of transactions) await insertTransactionRow(db, trx);
    });
  });
}

export function saveSettings(settings: Settings): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('storeName', ?)", [settings.storeName]);
      await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('trxCounter', ?)", [
        String(settings.trxCounter),
      ]);
    });
  });
}

export function saveSession(id: string | null): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    if (id) await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('session', ?)", [id]);
    else await db.runAsync("DELETE FROM settings WHERE key = 'session'");
  });
}

export function insertAccount(account: Account): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.runAsync(
      'INSERT INTO users (id, name, username, role, salt, hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [account.id, account.name, account.username, account.role, account.salt, account.hash, Date.now()],
    );
  });
}

export function updateUserRole(id: string, role: Role): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.runAsync('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  });
}

export function deleteAccountRow(id: string): Promise<void> {
  return enqueue(async () => {
    const db = await getDb();
    await db.runAsync('DELETE FROM users WHERE id = ?', [id]);
  });
}
