import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import { Deposit, Withdrawal } from '@/lib/types';

const WEB_TOP = Platform.OS === 'web' ? 67 : 0;
const WEB_BOTTOM = Platform.OS === 'web' ? 34 : 0;

type TxItem = (Deposit | Withdrawal) & { txType: 'deposit' | 'withdrawal' };

export default function HomeScreen() {
  const { userData, deposits, withdrawals, notifications } = useAuth();
  const insets = useSafeAreaInsets();
  const unread = notifications.filter((n) => !n.read).length;

  const name = userData?.displayName?.split(' ')[0] ?? 'there';
  const balance = userData?.balance ?? 0;
  const invested = userData?.investedAmount ?? 0;
  const rate = userData?.profitRate ?? 0.01;
  const todayProfit = invested > 0 ? Math.floor(invested * rate) : 0;
  const monthlyEst = Math.floor(invested * rate * 30);

  // Merge & sort recent transactions
  const recent: TxItem[] = [
    ...deposits.map((d) => ({ ...d, txType: 'deposit' as const })),
    ...withdrawals.map((w) => ({ ...w, txType: 'withdrawal' as const })),
  ]
    .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
    .slice(0, 5);

  const topPad = insets.top + WEB_TOP;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8, paddingBottom: insets.bottom + WEB_BOTTOM + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day,</Text>
          <Text style={styles.name}>{name} 👋</Text>
        </View>
        <Pressable onPress={() => router.push('/notifications')} style={styles.bellBtn}>
          <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
          {unread > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Balance Card */}
      <LinearGradient colors={['#1E2D45', '#131E35']} style={styles.balanceCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={styles.balanceCardTopRow}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <View style={styles.rateChip}>
            <Ionicons name="trending-up" size={12} color="#22C55E" />
            <Text style={styles.rateChipText}>{(rate * 100).toFixed(0)}% daily</Text>
          </View>
        </View>
        <Text style={styles.balanceVal}>Rs. {balance.toLocaleString()}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Invested</Text>
            <Text style={styles.statVal}>Rs. {invested.toLocaleString()}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Today's Profit</Text>
            <Text style={[styles.statVal, { color: '#22C55E' }]}>
              {invested > 0 ? `+Rs. ${todayProfit.toLocaleString()}` : 'Invest to earn'}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBlock}>
            <Text style={styles.statLabel}>Monthly Est.</Text>
            <Text style={[styles.statVal, { color: '#FFD700' }]}>
              {invested > 0 ? `Rs. ${monthlyEst.toLocaleString()}` : '—'}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Quick Actions */}
      <View style={styles.actions}>
        {[
          { icon: 'arrow-down-circle-outline', label: 'Deposit', color: '#22C55E', route: '/(tabs)/wallet' },
          { icon: 'flash-outline', label: 'Invest', color: '#FFD700', route: '/(tabs)/invest' },
          { icon: 'arrow-up-circle-outline', label: 'Withdraw', color: '#60A5FA', route: '/(tabs)/wallet' },
          { icon: 'people-outline', label: 'Refer', color: '#A78BFA', route: '/(tabs)/referral' },
        ].map((a) => (
          <Pressable key={a.label} onPress={() => router.push(a.route as any)} style={({ pressed }) => [styles.action, { opacity: pressed ? 0.7 : 1 }]}>
            <View style={[styles.actionIcon, { backgroundColor: a.color + '22' }]}>
              <Ionicons name={a.icon as any} size={22} color={a.color} />
            </View>
            <Text style={styles.actionLabel}>{a.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Investment Promo (if no investments yet) */}
      {invested === 0 && (
        <Pressable onPress={() => router.push('/(tabs)/invest')} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}>
          <LinearGradient colors={['#2A1F00', '#131E35']} style={styles.promoBanner} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <View style={styles.promoIcon}>
              <Ionicons name="flash" size={24} color="#FFD700" />
            </View>
            <View style={styles.promoText}>
              <Text style={styles.promoTitle}>Start Earning Today</Text>
              <Text style={styles.promoSub}>Buy a package and earn up to 15% daily profit</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FFD700" />
          </LinearGradient>
        </Pressable>
      )}

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Pressable onPress={() => router.push('/(tabs)/wallet')} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>
        {recent.length === 0 ? (
          <View style={styles.emptyActivity}>
            <Ionicons name="receipt-outline" size={32} color="#1E2D45" />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        ) : (
          recent.map((item) => (
            <View key={item.id + item.txType} style={styles.txRow}>
              <View style={[styles.txIcon, { backgroundColor: item.txType === 'deposit' ? '#0A2A14' : '#2A0A0A' }]}>
                <Ionicons
                  name={item.txType === 'deposit' ? 'arrow-down-circle' : 'arrow-up-circle'}
                  size={20}
                  color={item.txType === 'deposit' ? '#22C55E' : '#EF4444'}
                />
              </View>
              <View style={styles.txInfo}>
                <Text style={styles.txMethod}>{item.txType === 'deposit' ? 'Deposit' : 'Withdrawal'} · {item.method}</Text>
                <Text style={styles.txStatus}>{item.status}</Text>
              </View>
              <Text style={[styles.txAmount, { color: item.txType === 'deposit' ? '#22C55E' : '#EF4444' }]}>
                {item.txType === 'deposit' ? '+' : '-'}Rs. {item.amount.toLocaleString()}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { paddingHorizontal: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 13, color: '#94A3B8', marginBottom: 2 },
  name: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  bellBtn: { width: 44, height: 44, backgroundColor: '#131E35', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute', top: 6, right: 6,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#EF4444', alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  balanceCard: { borderRadius: 20, padding: 20, marginBottom: 16 },
  balanceCardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  balanceLabel: { fontSize: 12, color: '#94A3B8', letterSpacing: 0.5 },
  rateChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#0A2A14', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  rateChipText: { fontSize: 11, fontWeight: '700', color: '#22C55E' },
  balanceVal: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', marginBottom: 16 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statBlock: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 10, color: '#94A3B8', marginBottom: 3 },
  statVal: { fontSize: 12, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },
  statDivider: { width: 1, height: 28, backgroundColor: '#1E2D45' },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  action: { alignItems: 'center', gap: 6, flex: 1 },
  actionIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 11, fontWeight: '600', color: '#94A3B8' },
  promoBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 16, padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#2A1F00',
  },
  promoIcon: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#2A1F00', alignItems: 'center', justifyContent: 'center',
  },
  promoText: { flex: 1 },
  promoTitle: { fontSize: 14, fontWeight: '700', color: '#FFD700', marginBottom: 2 },
  promoSub: { fontSize: 12, color: '#94A3B8' },
  section: { marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  seeAll: { fontSize: 13, color: '#FFD700', fontWeight: '600' },
  emptyActivity: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  emptyText: { fontSize: 13, color: '#94A3B8' },
  txRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#131E35', borderRadius: 14, padding: 12, marginBottom: 8,
  },
  txIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  txInfo: { flex: 1 },
  txMethod: { fontSize: 13, fontWeight: '600', color: '#FFFFFF', marginBottom: 2, textTransform: 'capitalize' },
  txStatus: { fontSize: 11, color: '#94A3B8', textTransform: 'capitalize' },
  txAmount: { fontSize: 13, fontWeight: '700' },
});
