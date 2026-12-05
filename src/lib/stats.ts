import type { Transaction } from './store';

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_MS = 86_400_000;

export type DayStat = { label: string; total: number; count: number; tunai: number; qris: number };

export function dailySeries(transactions: Transaction[], days = 7): DayStat[] {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const series: DayStat[] = Array.from({ length: days }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return { label: DAYS[day.getDay()], total: 0, count: 0, tunai: 0, qris: 0 };
  });
  for (const trx of transactions) {
    const day = new Date(trx.createdAt);
    day.setHours(0, 0, 0, 0);
    const stat = series[Math.round((day.getTime() - start.getTime()) / DAY_MS)];
    if (!stat) continue;
    stat.total += trx.total;
    stat.count += 1;
    stat[trx.method] += trx.total;
  }
  return series;
}
