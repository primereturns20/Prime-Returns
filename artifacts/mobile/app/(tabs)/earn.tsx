import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';

const HOW_IT_WORKS = [
  { icon: 'share-social-outline', text: 'Share your unique referral code with friends' },
  { icon: 'person-add-outline', text: 'Friend registers using your code' },
  { icon: 'flash-outline', text: 'Friend makes their first investment' },
  { icon: 'cash-outline', text: 'You receive 5% bonus automatically' },
];

export default function EarnScreen() {
  const { userData } = useAuth();
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  const code = userData?.referralCode ?? '—';
  const spaced = code.split('').join(' ');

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
        message: `Join Prime Returns and start earning daily profits!\nUse my referral code: ${userData.referralCode}\n\nDownload now and get started with smart investments.`,
        title: 'Join Prime Returns',
      });
    } catch {}
  };

  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 0 : 90);

  return (
    <View style={styles.screen}>
      <AppHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Refer & Earn</Text>
        <Text style={styles.pageSubtitle}>Earn 5% on every friend's first investment</Text>

        {/* Stat Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconBox}>
              <Ionicons name="people-outline" size={22} color="#60A5FA" />
            </View>
            <Text style={styles.statNum}>{userData?.referredCount ?? 0}</Text>
            <Text style={styles.statLabel}>Friends Referred</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: '#0A2A1A' }]}>
              <Ionicons name="cash-outline" size={22} color="#22C55E" />
            </View>
            <Text style={[styles.statNum, { color: '#22C55E' }]}>
              Rs. {(userData?.referralEarnings ?? 0).toLocaleString()}
            </Text>
            <Text style={styles.statLabel}>Referral Earned</Text>
          </View>
        </View>

        {/* Bonus Info Card */}
        <View style={styles.bonusCard}>
          <View style={styles.bonusCircle}>
            <Text style={styles.bonusPercent}>5%</Text>
          </View>
          <View style={styles.bonusInfo}>
            <Text style={styles.bonusTitle}>Earn 5% Referral Bonus</Text>
            <Text style={styles.bonusSub}>For every friend's first investment — no limit on how many friends you refer</Text>
          </View>
        </View>

        {/* Referral Code */}
        <View style={styles.codeCard}>
          <Text style={styles.codeCardTitle}>Your Referral Code</Text>
          <Text style={styles.codeCardSub}>Friends enter this code when signing up</Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>{spaced}</Text>
          </View>
          <View style={styles.codeActions}>
            <Pressable
              onPress={handleCopy}
              style={({ pressed }) => [styles.copyBtn, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={copied ? '#22C55E' : '#FFFFFF'} />
              <Text style={[styles.copyBtnText, copied && { color: '#22C55E' }]}>{copied ? 'Copied!' : 'Copy Code'}</Text>
            </Pressable>
            <Pressable
              onPress={handleShare}
              style={({ pressed }) => [{ flex: 1, opacity: pressed ? 0.85 : 1 }]}
            >
              <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.shareBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                <Ionicons name="share-social-outline" size={16} color="#0B1120" />
                <Text style={styles.shareBtnText}>Share</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        {/* How It Works */}
        <Text style={styles.sectionTitle}>How it works</Text>
        {HOW_IT_WORKS.map((step, idx) => (
          <View key={idx} style={styles.step}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>{idx + 1}</Text>
            </View>
            <View style={styles.stepIconBox}>
              <Ionicons name={step.icon as any} size={18} color="#FFD700" />
            </View>
            <Text style={styles.stepText}>{step.text}</Text>
          </View>
        ))}

        {/* Example Earnings */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Example earnings</Text>
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableHeaderCell}>Friend's Investment</Text>
            <Text style={styles.tableHeaderCell}>Your Bonus (5%)</Text>
          </View>
          {[
            { inv: 'Rs. 10,000', bonus: 'Rs. 500' },
            { inv: 'Rs. 25,000', bonus: 'Rs. 1,250' },
            { inv: 'Rs. 50,000', bonus: 'Rs. 2,500' },
            { inv: 'Rs. 1,00,000', bonus: 'Rs. 5,000' },
          ].map((row) => (
            <View key={row.inv} style={styles.tableRow}>
              <Text style={styles.tableCell}>{row.inv}</Text>
              <Text style={[styles.tableCell, { color: '#22C55E', fontWeight: '600' }]}>{row.bonus}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B1120' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  pageTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  pageSubtitle: { fontSize: 13, color: '#94A3B8', marginBottom: 20 },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  statCard: { flex: 1, backgroundColor: '#131E35', borderRadius: 16, padding: 16, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: '#1E2D45' },
  statIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#0A1A2A', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  statNum: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: 11, color: '#94A3B8', textAlign: 'center' },

  bonusCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#131E35', borderRadius: 16, padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#FFD70030',
  },
  bonusCircle: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#2A1F00', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#FFD700',
  },
  bonusPercent: { fontSize: 20, fontWeight: '800', color: '#FFD700' },
  bonusInfo: { flex: 1 },
  bonusTitle: { fontSize: 15, fontWeight: '700', color: '#FFD700', marginBottom: 4 },
  bonusSub: { fontSize: 12, color: '#94A3B8', lineHeight: 17 },

  codeCard: {
    backgroundColor: '#131E35', borderRadius: 16, padding: 18,
    marginBottom: 20, borderWidth: 1, borderColor: '#1E2D45',
  },
  codeCardTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  codeCardSub: { fontSize: 12, color: '#94A3B8', marginBottom: 14 },
  codeBox: {
    backgroundColor: '#0B1120', borderRadius: 12,
    paddingVertical: 18, alignItems: 'center', marginBottom: 14,
    borderWidth: 1, borderColor: '#1E2D45',
  },
  codeText: { fontSize: 24, fontWeight: '800', color: '#FFD700', letterSpacing: 4 },
  codeActions: { flexDirection: 'row', gap: 10 },
  copyBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 12, paddingVertical: 13,
    borderWidth: 1.5, borderColor: '#2A3A50',
  },
  copyBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  shareBtn: { borderRadius: 12, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  shareBtnText: { fontSize: 14, fontWeight: '700', color: '#0B1120' },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginBottom: 12 },
  step: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#131E35', borderRadius: 12, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#1E2D45',
  },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontSize: 12, fontWeight: '800', color: '#0B1120' },
  stepIconBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#1A2740', alignItems: 'center', justifyContent: 'center' },
  stepText: { flex: 1, fontSize: 13, color: '#FFFFFF', lineHeight: 18 },

  table: { backgroundColor: '#131E35', borderRadius: 14, overflow: 'hidden', marginBottom: 24, borderWidth: 1, borderColor: '#1E2D45' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#1E2D45', paddingVertical: 10, paddingHorizontal: 14 },
  tableHeaderCell: { flex: 1, fontSize: 12, fontWeight: '700', color: '#94A3B8' },
  tableRow: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: '#1E2D45' },
  tableCell: { flex: 1, fontSize: 13, color: '#FFFFFF' },
});
