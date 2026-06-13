import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const { userData, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const [loggingOut, setLoggingOut] = useState(false);

  const initials = (userData?.displayName ?? 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          try { await logout(); } catch {}
          setLoggingOut(false);
        },
      },
    ]);
  };

  const stats = [
    { label: 'Balance', value: `Rs. ${(userData?.balance ?? 0).toLocaleString()}`, color: '#FFFFFF' },
    { label: 'Invested', value: `Rs. ${(userData?.investedAmount ?? 0).toLocaleString()}`, color: '#60A5FA' },
    { label: 'Daily Rate', value: `${((userData?.profitRate ?? 0.01) * 100).toFixed(0)}%`, color: '#FFD700' },
    { label: 'Referrals', value: String(userData?.referredCount ?? 0), color: '#22C55E' },
  ];

  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 0 : 90);

  return (
    <View style={{ flex: 1, backgroundColor: '#0B1120' }}>
    <AppHeader />
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]} showsVerticalScrollIndicator={false}>
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{userData?.displayName ?? '—'}</Text>
        <Text style={styles.email}>{userData?.email ?? '—'}</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map((s) => (
          <View key={s.label} style={styles.statCard}>
            <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Referral Code */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Info</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Referral Code</Text>
          <Text style={styles.infoVal}>{userData?.referralCode ?? '—'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Referral Earnings</Text>
          <Text style={[styles.infoVal, { color: '#22C55E' }]}>
            Rs. {(userData?.referralEarnings ?? 0).toLocaleString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Member Since</Text>
          <Text style={styles.infoVal}>
            {userData?.createdAt?.toDate
              ? userData.createdAt.toDate().toLocaleDateString()
              : '—'}
          </Text>
        </View>
      </View>

      {/* Menu */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>More</Text>
        {[
          { icon: 'shield-checkmark-outline', label: 'Security', color: '#60A5FA' },
          { icon: 'help-circle-outline', label: 'Help & Support', color: '#94A3B8' },
          { icon: 'information-circle-outline', label: 'About Prime Returns', color: '#94A3B8' },
        ].map((item) => (
          <Pressable key={item.label} style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.7 : 1 }]}>
            <Ionicons name={item.icon as any} size={20} color={item.color} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={16} color="#1E2D45" />
          </Pressable>
        ))}
      </View>

      {/* Logout */}
      <Pressable
        onPress={handleLogout}
        disabled={loggingOut}
        style={({ pressed }) => [styles.logoutBtn, { opacity: pressed || loggingOut ? 0.7 : 1 }]}
      >
        {loggingOut
          ? <ActivityIndicator color="#EF4444" />
          : <>
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </>
        }
      </Pressable>

      <Text style={styles.version}>Prime Returns v1.0.0</Text>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 16, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 24 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: '#0B1120' },
  name: { fontSize: 20, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  email: { fontSize: 13, color: '#94A3B8' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1, minWidth: '45%', backgroundColor: '#131E35',
    borderRadius: 14, padding: 14, alignItems: 'center',
  },
  statVal: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 11, color: '#94A3B8' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#94A3B8', letterSpacing: 1, marginBottom: 10 },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#131E35', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  infoLabel: { fontSize: 13, color: '#94A3B8' },
  infoVal: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#131E35', borderRadius: 12, padding: 14, marginBottom: 8,
  },
  menuLabel: { flex: 1, fontSize: 14, color: '#FFFFFF' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#2A0A0A', borderRadius: 14, padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: '#EF4444',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: '#EF4444' },
  version: { textAlign: 'center', fontSize: 12, color: '#1E2D45' },
});
