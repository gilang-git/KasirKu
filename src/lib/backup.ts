import { CATEGORIES, type IconName, type Product } from './catalog';
import type { PaymentMethod, Settings, Transaction, TransactionItem } from './store';

export type BackupData = {
  app: 'kasirku';
  version: 1;
  exportedAt: string;
  settings: Settings;
  products: Product[];
  transactions: Transaction[];
};

export type BackupParseResult = { ok: true; data: BackupData } | { ok: false; error: string };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export function parseBackup(text: string): BackupParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Isi backup bukan JSON yang valid. Pastikan seluruh teks backup tersalin.' };
  }
  if (!isRecord(raw) || raw.app !== 'kasirku' || raw.version !== 1)
    return { ok: false, error: 'Format backup tidak dikenali. Gunakan backup yang dibuat oleh KasirKu.' };

  const rawSettings = raw.settings;
  if (
    !isRecord(rawSettings) ||
    typeof rawSettings.storeName !== 'string' ||
    !isNumber(rawSettings.trxCounter) ||
    rawSettings.trxCounter < 0
  )
    return { ok: false, error: 'Pengaturan toko di dalam backup tidak valid.' };

  if (!Array.isArray(raw.products)) return { ok: false, error: 'Daftar produk di backup tidak ditemukan.' };
  if (!Array.isArray(raw.transactions)) return { ok: false, error: 'Daftar transaksi di backup tidak ditemukan.' };

  const productIds = new Set<string>();
  const products: Product[] = [];
  for (const [index, value] of raw.products.entries()) {
    if (
      !isRecord(value) ||
      typeof value.id !== 'string' ||
      !value.id ||
      typeof value.name !== 'string' ||
      !value.name.trim() ||
      !isNumber(value.price) ||
      value.price < 0 ||
      typeof value.categoryId !== 'string'
    )
      return { ok: false, error: `Produk ke-${index + 1} di backup tidak valid.` };
    if (productIds.has(value.id)) return { ok: false, error: 'Backup berisi ID produk yang sama lebih dari sekali.' };
    productIds.add(value.id);
    products.push({
      id: value.id,
      name: value.name.trim().slice(0, 80),
      price: Math.round(value.price),
      categoryId: CATEGORIES.some((c) => c.id === value.categoryId) ? value.categoryId : 'lainnya',
      icon: typeof value.icon === 'string' ? (value.icon as IconName) : undefined,
      image: typeof value.image === 'string' && value.image ? value.image : undefined,
    });
  }

  const transactionIds = new Set<string>();
  const transactions: Transaction[] = [];
  for (const [index, value] of raw.transactions.entries()) {
    const label = `Transaksi ke-${index + 1} di backup tidak valid.`;
    if (
      !isRecord(value) ||
      typeof value.id !== 'string' ||
      !value.id ||
      typeof value.number !== 'string' ||
      !value.number ||
      typeof value.createdAt !== 'string' ||
      Number.isNaN(Date.parse(value.createdAt)) ||
      (value.method !== 'tunai' && value.method !== 'qris') ||
      !isNumber(value.total) ||
      value.total < 0 ||
      typeof value.cashier !== 'string' ||
      !Array.isArray(value.items)
    )
      return { ok: false, error: label };
    if (transactionIds.has(value.id)) return { ok: false, error: 'Backup berisi ID transaksi yang sama lebih dari sekali.' };
    transactionIds.add(value.id);

    const items: TransactionItem[] = [];
    for (const [itemIndex, rawItem] of value.items.entries()) {
      if (
        !isRecord(rawItem) ||
        typeof rawItem.productId !== 'string' ||
        typeof rawItem.name !== 'string' ||
        !isNumber(rawItem.price) ||
        rawItem.price < 0 ||
        !isNumber(rawItem.qty) ||
        rawItem.qty < 1
      )
        return { ok: false, error: `Item ke-${itemIndex + 1} pada transaksi ke-${index + 1} tidak valid.` };
      items.push({
        productId: rawItem.productId,
        name: rawItem.name,
        price: Math.round(rawItem.price),
        qty: Math.floor(rawItem.qty),
      });
    }

    transactions.push({
      id: value.id,
      number: value.number,
      createdAt: value.createdAt,
      method: value.method as PaymentMethod,
      items,
      total: Math.round(value.total),
      proofUri: typeof value.proofUri === 'string' && value.proofUri ? value.proofUri : undefined,
      cashier: value.cashier,
    });
  }

  return {
    ok: true,
    data: {
      app: 'kasirku',
      version: 1,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
      settings: {
        storeName: rawSettings.storeName.trim().slice(0, 40) || 'Toko Saya',
        trxCounter: Math.floor(rawSettings.trxCounter),
      },
      products,
      transactions,
    },
  };
}
