import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export type IconName = keyof typeof MaterialCommunityIcons.glyphMap;

export type Category = {
  id: string;
  name: string;
  hint: string;
  icon: IconName;
  bg: string;
  fg: string;
};

export type Product = {
  id: string;
  name: string;
  price: number;
  categoryId: string;
  icon?: IconName;
  image?: string;
};

export const CATEGORIES: Category[] = [
  { id: 'makanan', name: 'Makanan', hint: 'Mi instan, roti, biskuit, dll', icon: 'silverware-fork-knife', bg: '#FFF1CC', fg: '#946200' },
  { id: 'minuman', name: 'Minuman', hint: 'Air mineral, kopi, teh, dll', icon: 'cup-outline', bg: '#D5F1EE', fg: '#0B6B64' },
  { id: 'snack', name: 'Snack', hint: 'Cemilan, permen, dll', icon: 'candy-outline', bg: '#FDE0DC', fg: '#B02F24' },
  { id: 'rumah', name: 'Kebutuhan Rumah', hint: 'Sabun, deterjen, tisu, dll', icon: 'home-outline', bg: '#DDF2E6', fg: '#0F7A52' },
  { id: 'alat-tulis', name: 'Alat Tulis', hint: 'Pulpen, buku, alat tulis, dll', icon: 'pencil-outline', bg: '#EAE3FB', fg: '#5B38B5' },
  { id: 'lainnya', name: 'Lainnya', hint: 'Barang lainnya', icon: 'view-grid-outline', bg: '#E1E8FB', fg: '#3550AE' },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

export const SEED_PRODUCTS: Product[] = [
  { id: 'p-indomie-goreng', name: 'Indomie Goreng', price: 2500, categoryId: 'makanan', icon: 'noodles' },
  { id: 'p-indomie-soto', name: 'Indomie Soto', price: 2500, categoryId: 'makanan', icon: 'noodles' },
  { id: 'p-roti-tawar', name: 'Roti Tawar', price: 12000, categoryId: 'makanan', icon: 'bread-slice-outline' },
  { id: 'p-biskuit-roma', name: 'Biskuit Roma', price: 3000, categoryId: 'makanan', icon: 'cookie-outline' },
  { id: 'p-wafer-cokelat', name: 'Wafer Cokelat', price: 2000, categoryId: 'makanan', icon: 'cookie' },
  { id: 'p-mi-cup', name: 'Mi Instan Cup', price: 5000, categoryId: 'makanan', icon: 'pot-steam-outline' },
  { id: 'p-aqua-600', name: 'Aqua 600ml', price: 3000, categoryId: 'minuman', icon: 'cup-water' },
  { id: 'p-teh-botol', name: 'Teh Botol', price: 5000, categoryId: 'minuman', icon: 'tea-outline' },
  { id: 'p-kopi-sachet', name: 'Kopi Sachet', price: 2000, categoryId: 'minuman', icon: 'coffee-outline' },
  { id: 'p-keripik', name: 'Keripik Singkong', price: 5000, categoryId: 'snack', icon: 'popcorn' },
  { id: 'p-permen', name: 'Permen Mint', price: 500, categoryId: 'snack', icon: 'candy-outline' },
  { id: 'p-sabun', name: 'Sabun Mandi', price: 4000, categoryId: 'rumah', icon: 'hand-wash-outline' },
  { id: 'p-tisu', name: 'Tisu Gulung', price: 8000, categoryId: 'rumah', icon: 'paper-roll-outline' },
  { id: 'p-pulpen', name: 'Pulpen', price: 3000, categoryId: 'alat-tulis', icon: 'pen' },
  { id: 'p-buku-tulis', name: 'Buku Tulis', price: 5000, categoryId: 'alat-tulis', icon: 'notebook-outline' },
  { id: 'p-baterai', name: 'Baterai AA', price: 6000, categoryId: 'lainnya', icon: 'battery-outline' },
];
