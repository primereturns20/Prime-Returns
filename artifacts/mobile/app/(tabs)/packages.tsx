import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { Package, PACKAGES } from '@/lib/types';

function PackageCard({ pkg, onBuy, userRate }: { pkg: Package; onBuy: () => void; userRate: number }) {
  const isActive = userRate >= pkg.dailyRate;
  return (
    <Pressable
      onPress={onBuy}
      style={({ pressed }) => [styles.pkgCard, isActive && styles.pkgCardActive, { opacity: pressed ? 0.9 : 1 }]}
    >
      {isActive && (
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>ACTIVE</Text>
        </View>
      )}
      <View style={styles.pkgTop}>
        <View style={styles.pkgIcon}>
          <Ionicons name="flash" size={20} color="#FFD700" />
        </View>
        <View style={styles.pkgRateBox}>
          <Text style={styles.pkgRateNum}>{pkg.label}</Text>
          <Text style={styles.pkgRateLabel}>daily</Text>
        </View>
      </View>
      <Text style={styles.pkgName}>{pkg.name}</Text>
      <Text style={styles.pkgPrice}>Rs. {pkg.price.toLocaleString()}</Text>
      <View style={styles.pkgEst}>
        <Text style={styles.pkgEstLabel}>Monthly est.</Text>
        <Text style={styles.pkgEstVal}>Rs. {Math.floor(pkg.price * pkg.dailyRate * 30).toLocaleString()}</Text>
      </View>
    </Pressable>
  );
}

export default function PackagesScreen() {
  const { userData, buyPackage } = useAuth();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Package | null>(null);
  const [loading, setLoading] = useState(false);

  const handleBuy = (pkg: Package) => {
    if (!userData) return;
    if (userData.balance < pkg.price) {
      Alert.alert('Insufficient Balance', `You need Rs. ${pkg.price.toLocaleString()} but have Rs. ${userData.balance.toLocaleString()}.`);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelected(pkg);
  };

  const confirmBuy = async () => {
    if (!selected || !userData) return;
    setLoading(true);
    try {
      await buyPackage(selected);
      setSelected(null);
      Alert.alert('Activated! 🚀', `${selected.name} package is now active.${!userData.firstPackageBought ? ' 50% cashback credited!' : ''}`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const projectedDaily = selected && userData
    ? Math.floor((userData.investedAmount + selected.price) * selected.dailyRate)
    : 0;

  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 0 : 90);

  return (
    <View style={styles.screen}>
      <AppHeader />

      <FlatList
        data={PACKAGES}
        numColumns={2}
        keyExtractor={(p) => p.id}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {userData && (
              <View style={styles.statusCard}>
                <View style={styles.statusItem}>
                  <Text style={styles.statusLabel}>Total Invested</Text>
                  <Text style={styles.statusVal}>Rs. {userData.investedAmount.toLocaleString()}</Text>
                </View>
                <View style={styles.statusDivider} />
                <View style={styles.statusItem}>
                  <Text style={styles.statusLabel}>Daily Rate</Text>
                  <Text style={[styles.statusVal, { color: '#FFD700' }]}>{(userData.profitRate * 100).toFixed(0)}%</Text>
                </View>
                <View style={styles.statusDivider} />
                <View style={styles.statusItem}>
                  <Text style={styles.statusLabel}>Daily Earn</Text>
                  <Text style={[styles.statusVal, { color: '#22C55E' }]}>
                    Rs. {Math.floor(userData.investedAmount * userData.profitRate).toLocaleString()}
                  </Text>
                </View>
              </View>
            )}
            {!userData?.firstPackageBought && (
              <View style={styles.cashbackBanner}>
                <Ionicons name="gift" size={16} color="#FFD700" />
                <Text style={styles.cashbackText}>50% cashback on your first package!</Text>
              </View>
            )}
            <Text style={styles.sectionTitle}>Investment Packages</Text>
          </View>
        }
        renderItem={({ item }) => (
          <PackageCard pkg={item} onBuy={() => handleBuy(item)} userRate={userData?.profitRate ?? 0.01} />
        )}
      />

      <Modal visible={!!selected} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <Pressable onPress={() => setSelected(null)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.modalTitle}>Confirm Purchase</Text>
              <View style={{ width: 36 }} />
            </View>
            {selected && userData && (
              <>
                <View style={styles.modalRows}>
                  {[
                    ['Package', selected.name],
                    ['Price', `Rs. ${selected.price.toLocaleString()}`],
                    ['Your Balance', `Rs. ${userData.balance.toLocaleString()}`],
                    ['Daily Rate', selected.label],
                    ['Projected Daily Earn', `Rs. ${projectedDaily.toLocaleString()}`],
                    ['Monthly Estimate', `Rs. ${(projectedDaily * 30).toLocaleString()}`],
                    ...(!userData.firstPackageBought ? [['50% Cashback', `Rs. ${Math.floor(selected.price * 0.5).toLocaleString()}`] as [string, string]] : []),
                  ].map(([label, value]) => (
                    <View key={label} style={styles.modalRow}>
                      <Text style={styles.modalRowLabel}>{label}</Text>
                      <Text style={[styles.modalRowVal, String(label).includes('Cashback') && { color: '#22C55E' }]}>{value}</Text>
                    </View>
                  ))}
                </View>
                <Pressable onPress={confirmBuy} disabled={loading} style={({ pressed }) => [{ opacity: pressed || loading ? 0.85 : 1 }]}>
                  <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.confirmBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    {loading ? <ActivityIndicator color="#0B1120" /> : <Text style={styles.confirmBtnText}>Confirm Purchase</Text>}
                  </LinearGradient>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B1120' },
  list: { paddingHorizontal: 12 },
  row: { gap: 12, marginBottom: 12 },
  statusCard: { flexDirection: 'row', backgroundColor: '#131E35', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#1E2D45' },
  statusItem: { flex: 1, alignItems: 'center' },
  statusLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  statusVal: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  statusDivider: { width: 1, height: 32, backgroundColor: '#1E2D45' },
  cashbackBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#2A1F00', borderRadius: 10, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#FFD70040' },
  cashbackText: { fontSize: 13, color: '#FFD700', fontWeight: '600' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 12 },
  pkgCard: { flex: 1, backgroundColor: '#131E35', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#1E2D45' },
  pkgCardActive: { borderColor: '#FFD700' },
  activeBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: '#FFD700', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  activeBadgeText: { fontSize: 9, fontWeight: '800', color: '#0B1120', letterSpacing: 0.5 },
  pkgTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  pkgIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#2A1F00', alignItems: 'center', justifyContent: 'center' },
  pkgRateBox: { alignItems: 'flex-end' },
  pkgRateNum: { fontSize: 22, fontWeight: '800', color: '#FFD700' },
  pkgRateLabel: { fontSize: 10, color: '#94A3B8' },
  pkgName: { fontSize: 13, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  pkgPrice: { fontSize: 12, color: '#94A3B8', marginBottom: 8 },
  pkgEst: {},
  pkgEstLabel: { fontSize: 10, color: '#94A3B8' },
  pkgEstVal: { fontSize: 12, fontWeight: '600', color: '#22C55E' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#0F1928', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingTop: 10 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#2A3A50', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  modalRows: { gap: 14, marginBottom: 24 },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  modalRowLabel: { fontSize: 14, color: '#94A3B8' },
  modalRowVal: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  confirmBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#0B1120' },
});
