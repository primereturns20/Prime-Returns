import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/context/AuthContext';

const EXAMPLE_EARNINGS = [
  { invest: 'Rs. 10,000', earn: 'Rs. 500' },
  { invest: 'Rs. 25,000', earn: 'Rs. 1,250' },
  { invest: 'Rs. 50,000', earn: 'Rs. 2,500' },
  { invest: 'Rs. 100,000', earn: 'Rs. 5,000' },
];

export default function ReferralScreen() {
  const { userData } = useAuth();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!userData?.referralCode) return;
    await Clipboard.setStringAsync(userData.referralCode);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (!userData?.referralCode) return;
    try {
      await Share.share({
        message: `Join Prime Returns and start earning daily profits! Use my referral code: ${userData.referralCode}\n\nDownload now and get started with smart investments.`,
        title: 'Join Prime Returns',
      });
    } catch {}
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Stats */}
      <View style={styles.statsRow}>
        <LinearGradient colors={['#1A2740', '#131E35']} style={styles.statCard}>
          <Ionicons name="people" size={24} color="#60A5FA" />
          <Text style={styles.statNum}>{userData?.referredCount ?? 0}</Text>
          <Text style={styles.statLabel}>Friends Referred</Text>
        </LinearGradient>
        <LinearGradient colors={['#1A2740', '#131E35']} style={styles.statCard}>
          <Ionicons name="cash" size={24} color="#22C55E" />
          <Text style={[styles.statNum, { color: '#22C55E' }]}>
            Rs. {(userData?.referralEarnings ?? 0).toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Earned</Text>
        </LinearGradient>
      </View>

      {/* Referral Code */}
      <View style={styles.codeCard}>
        <Text style={styles.codeLabel}>Your Referral Code</Text>
        <Pressable onPress={handleCopy} style={styles.codeBox}>
          <Text style={styles.codeText}>{userData?.referralCode ?? '—'}</Text>
          <View style={styles.copyBtn}>
            <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={18} color={copied ? '#22C55E' : '#FFD700'} />
            <Text style={[styles.copyText, copied && { color: '#22C55E' }]}>{copied ? 'Copied!' : 'Copy'}</Text>
          </View>
        </Pressable>

        <Pressable onPress={handleShare} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
          <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.shareBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Ionicons name="share-social" size={18} color="#0B1120" />
            <Text style={styles.shareBtnText}>Share with Friends</Text>
          </LinearGradient>
        </Pressable>
      </View>

      {/* Rate Info */}
      <View style={styles.rateCard}>
        <View style={styles.rateCircle}>
          <Text style={styles.rateNum}>5%</Text>
          <Text style={styles.rateLabel}>Bonus</Text>
        </View>
        <View style={styles.rateInfo}>
          <Text style={styles.rateTitle}>Earn 5% per Referral</Text>
          <Text style={styles.rateSub}>You earn 5% of your friend's first investment amount, credited instantly.</Text>
        </View>
      </View>

      {/* How It Works */}
      <Text style={styles.sectionTitle}>How It Works</Text>
      {[
        { icon: 'share-social', step: '1', text: 'Share your unique code with friends' },
        { icon: 'person-add', step: '2', text: 'Friend registers with your code' },
        { icon: 'wallet', step: '3', text: 'Friend makes their first investment' },
        { icon: 'cash', step: '4', text: 'You receive 5% bonus automatically' },
      ].map((s) => (
        <View key={s.step} style={styles.step}>
          <View style={styles.stepNum}><Text style={styles.stepNumText}>{s.step}</Text></View>
          <Ionicons name={s.icon as any} size={18} color="#FFD700" />
          <Text style={styles.stepText}>{s.text}</Text>
        </View>
      ))}

      {/* Example Earnings */}
      <Text style={styles.sectionTitle}>Example Earnings</Text>
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderCell}>Friend's Investment</Text>
          <Text style={styles.tableHeaderCell}>Your Bonus (5%)</Text>
        </View>
        {EXAMPLE_EARNINGS.map((row) => (
          <View key={row.invest} style={styles.tableRow}>
            <Text style={styles.tableCell}>{row.invest}</Text>
            <Text style={[styles.tableCell, { color: '#22C55E', fontWeight: '600' }]}>{row.earn}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 16, paddingBottom: 32 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: 'center', gap: 6 },
  statNum: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: 11, color: '#94A3B8', textAlign: 'center' },
  codeCard: { backgroundColor: '#131E35', borderRadius: 16, padding: 18, marginBottom: 16, gap: 12 },
  codeLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '600', letterSpacing: 0.5 },
  codeBox: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1A2740', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#FFD700',
  },
  codeText: { fontSize: 22, fontWeight: '800', color: '#FFD700', letterSpacing: 2 },
  copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  copyText: { fontSize: 13, fontWeight: '600', color: '#FFD700' },
  shareBtn: { borderRadius: 12, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  shareBtnText: { fontSize: 15, fontWeight: '700', color: '#0B1120' },
  rateCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#131E35', borderRadius: 16, padding: 16, marginBottom: 20,
  },
  rateCircle: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: '#2A1F00', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#FFD700',
  },
  rateNum: { fontSize: 18, fontWeight: '800', color: '#FFD700' },
  rateLabel: { fontSize: 10, color: '#94A3B8' },
  rateInfo: { flex: 1 },
  rateTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 4 },
  rateSub: { fontSize: 13, color: '#94A3B8', lineHeight: 18 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 12 },
  step: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginBottom: 10, backgroundColor: '#131E35', borderRadius: 12, padding: 12,
  },
  stepNum: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { fontSize: 12, fontWeight: '800', color: '#0B1120' },
  stepText: { flex: 1, fontSize: 13, color: '#FFFFFF' },
  table: { backgroundColor: '#131E35', borderRadius: 14, overflow: 'hidden', marginBottom: 24 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#1E2D45', paddingVertical: 10, paddingHorizontal: 14 },
  tableHeaderCell: { flex: 1, fontSize: 12, fontWeight: '700', color: '#94A3B8' },
  tableRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: '#1E2D45' },
  tableCell: { flex: 1, fontSize: 13, color: '#FFFFFF' },
});
