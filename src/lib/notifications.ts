import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { rupiah } from './format';
import type { Transaction } from './store';

const CHANNEL = 'transaksi';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function allowed() {
  if (Platform.OS === 'android')
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Transaksi',
      importance: AndroidImportance.HIGH,
    });
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function send(transaction: Transaction) {
  if (!(await allowed())) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Transaksi berhasil',
      body: `${transaction.number} · ${rupiah(transaction.total)} · ${transaction.method === 'qris' ? 'QRIS' : 'Tunai'}`,
      data: { transactionId: transaction.id },
    },
    trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null,
  });
}

export function notifyTransaction(transaction: Transaction) {
  send(transaction).catch(() => {});
}

export function useNotificationObserver() {
  useEffect(() => {
    function open(notification: Notifications.Notification) {
      const id = notification.request.content.data?.transactionId;
      if (typeof id !== 'string') return;
      router.push({ pathname: '/transaksi/[id]', params: { id } });
      Notifications.clearLastNotificationResponse();
    }

    const last = Notifications.getLastNotificationResponse();
    if (last?.notification) open(last.notification);

    const sub = Notifications.addNotificationResponseReceivedListener((response) => open(response.notification));
    return () => sub.remove();
  }, []);
}
