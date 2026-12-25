import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AdminGuard } from '@/components/admin-guard';
import { Button, ConfirmDialog, Header, Icon, Screen, T, Tap } from '@/components/ui';
import { colors, font, panel, radius, space } from '@/constants/theme';
import { useStore, type Role, type User } from '@/lib/store';

function initialsOf(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}

function PenggunaHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, users, setUserRole, deleteUser } = useStore();
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<User | null>(null);

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const kasirCount = users.length - adminCount;

  function changeRole(target: User, role: Role) {
    const result = setUserRole(target.id, role);
    setError(result.ok ? '' : result.error);
  }

  return (
    <Screen>
      <Header title="Manajemen Pengguna" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}>
        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <T variant="h1">{users.length}</T>
            <T variant="small" color={colors.muted}>
              total pengguna
            </T>
          </View>
          <View style={styles.summaryItem}>
            <T variant="h1">{adminCount}</T>
            <T variant="small" color={colors.muted}>
              admin
            </T>
          </View>
          <View style={styles.summaryItem}>
            <T variant="h1">{kasirCount}</T>
            <T variant="small" color={colors.muted}>
              kasir
            </T>
          </View>
        </View>

        {!!error && (
          <View style={styles.errorBox} accessibilityLiveRegion="polite">
            <Icon name="alert-circle-outline" size={18} color={colors.danger} />
            <T variant="small" color={colors.danger} style={styles.flex}>
              {error}
            </T>
          </View>
        )}

        <Button label="Tambah Pengguna" icon="account-plus-outline" onPress={() => router.push('/admin/pengguna/tambah')} />

        <T variant="h2" accessibilityRole="header">
          Daftar Pengguna
        </T>

        <View style={styles.list}>
          {users.map((item) => {
            const isSelf = item.id === user?.id;
            const isAdmin = item.role === 'admin';
            const lastAdmin = isAdmin && adminCount <= 1;
            const nextRole: Role = isAdmin ? 'kasir' : 'admin';
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.userHead}>
                  <View style={[styles.avatar, { backgroundColor: isAdmin ? colors.ink : colors.accent }]}>
                    <T variant="title" color="#FFFFFF">
                      {initialsOf(item.name)}
                    </T>
                  </View>
                  <View style={styles.flex}>
                    <View style={styles.nameRow}>
                      <T variant="title" numberOfLines={1} style={styles.name}>
                        {item.name}
                      </T>
                      {isSelf && (
                        <View style={styles.selfBadge}>
                          <T variant="small" color={colors.primaryDark} style={styles.badgeText}>
                            Anda
                          </T>
                        </View>
                      )}
                    </View>
                    <T variant="small" color={colors.muted} numberOfLines={1}>
                      @{item.username}
                    </T>
                  </View>
                  <View style={[styles.roleBadge, isAdmin ? styles.roleAdmin : styles.roleKasir]}>
                    <Icon name={isAdmin ? 'shield-crown-outline' : 'account-outline'} size={14} color={isAdmin ? colors.accent : colors.ink} />
                    <T variant="small" color={isAdmin ? colors.accent : colors.ink} style={styles.badgeText}>
                      {isAdmin ? 'Admin' : 'Kasir'}
                    </T>
                  </View>
                </View>

                <View style={styles.actions}>
                  <Tap
                    onPress={() => changeRole(item, nextRole)}
                    disabled={lastAdmin}
                    accessibilityLabel={`${isAdmin ? 'Jadikan kasir' : 'Jadikan admin'} ${item.name}`}
                    accessibilityState={{ disabled: lastAdmin }}
                    style={styles.action}>
                    <Icon name={isAdmin ? 'account-arrow-down-outline' : 'account-arrow-up-outline'} size={18} color={colors.ink} />
                    <T variant="label" color={colors.ink}>
                      {isAdmin ? 'Jadikan Kasir' : 'Jadikan Admin'}
                    </T>
                  </Tap>
                  {!isSelf && (
                    <Tap
                      onPress={() => setConfirmDelete(item)}
                      accessibilityLabel={`Hapus pengguna ${item.name}`}
                      style={[styles.action, styles.actionDanger]}>
                      <Icon name="trash-can-outline" size={18} color={colors.danger} />
                      <T variant="label" color={colors.danger}>
                        Hapus
                      </T>
                    </Tap>
                  )}
                </View>
                {lastAdmin && (
                  <T variant="small" color={colors.muted}>
                    Admin terakhir tidak bisa diturunkan menjadi kasir.
                  </T>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={!!confirmDelete}
        title={`Hapus ${confirmDelete?.name ?? 'pengguna'}?`}
        message={`Akun @${confirmDelete?.username ?? ''} tidak akan bisa masuk lagi. Riwayat transaksi yang pernah dibuat tetap tersimpan.`}
        confirmLabel="Hapus"
        destructive
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (!confirmDelete) return;
          const result = deleteUser(confirmDelete.id);
          setError(result.ok ? '' : result.error);
          setConfirmDelete(null);
        }}
      />
    </Screen>
  );
}

export default function PenggunaScreen() {
  return (
    <AdminGuard>
      <PenggunaHome />
    </AdminGuard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: space.lg, gap: space.md },
  summary: { flexDirection: 'row', gap: space.sm },
  summaryItem: { flex: 1, alignItems: 'center', padding: space.md, borderRadius: radius.md, gap: 2, ...panel },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  list: { gap: space.md },
  card: { padding: space.lg, gap: space.md, borderRadius: radius.lg, ...panel },
  userHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  name: { flexShrink: 1 },
  selfBadge: { paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.primarySoft },
  badgeText: { fontFamily: font.bold },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  roleAdmin: { backgroundColor: '#EAE3FB' },
  roleKasir: { backgroundColor: colors.primarySoft },
  actions: { flexDirection: 'row', gap: space.sm },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSoft,
  },
  actionDanger: { flex: 0, paddingHorizontal: space.lg, backgroundColor: colors.dangerSoft },
});
