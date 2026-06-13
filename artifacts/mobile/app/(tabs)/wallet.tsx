import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { useAuth } from '@/context/AuthContext';
import { Deposit, MIN_AMOUNT, Withdrawal } from '@/lib/types';

type FilterType = 'all' | 'deposits' | 'withdrawals';

const DEP_METHODS = [
  { id: 'bank', label: 'Bank', icon: 'business-outline' },
  { id: 'easypaisa', label: 'EasyPaisa', icon: 'phone-portrait-outline' },
  { id: 'jazzcash', label: 'JazzCash', icon: 'phone-portrait-outline' },
];
const WD_METHODS = [
  { id: 'jazzcash', label: 'JazzCash', icon: 'phone-portrait-outline' },
  { id: 'easypaisa', label: 'EasyPaisa', icon: 'phone-portrait-outline' },
  { id: 'bank', label: 'Bank', icon: 'business-outline' },
];
const DEP_QUICK = [1000, 2000, 5000, 10000, 25000];

type TxItem = (Deposit | Withdrawal) & { txType: 'deposit' | 'withdrawal' };

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string }> = {
    pending: { color: '#FFD700' },
    approved: { color: '#22C55E' },
    rejected: { color: '#EF4444' },
  };
  const s = map[status] ?? map.pending;
  return <Text style={[styles.badge, { color: s.color }]}>{status.toUpperCase()}</Text>;
}

function TxRow({ item }: { item: TxItem }) {
  const isDeposit = item.txType === 'deposit';
  const date = item.createdAt?.toDate?.()?.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) ?? '—';
  const methodLabel = item.method.charAt(0).toUpperCase() + item.method.slice(1);
  const title = isDeposit ? `Deposit via ${methodLabel}` : `Withdrawal via ${methodLabel}`;
  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: isDeposit ? '#0A2A14' : '#2A0A0A' }]}>
        <Ionicons
          name={isDeposit ? 'arrow-down' : 'arrow-up'}
          size={18}
          color={isDeposit ? '#22C55E' : '#EF4444'}
        />
      </View>
      <View style={styles.txMid}>
        <Text style={styles.txTitle}>{title}</Text>
        <View style={styles.txSubRow}>
          <Text style={styles.txDate}>{date}</Text>
          <StatusBadge status={item.status} />
        </View>
      </View>
      <Text style={[styles.txAmount, { color: isDeposit ? '#22C55E' : '#EF4444' }]}>
        {isDeposit ? '+' : '-'}Rs. {item.amount.toLocaleString()}
      </Text>
    </View>
  );
}

export default function WalletScreen() {
  const { userData, deposits, withdrawals, paymentInfo, submitDeposit, submitWithdrawal, uploadScreenshot } = useAuth();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<FilterType>('all');

  const [showDeposit, setShowDeposit] = useState(false);
  const [depMethod, setDepMethod] = useState('bank');
  const [depAmount, setDepAmount] = useState('');
  const [depSenderName, setDepSenderName] = useState('');
  const [depTxId, setDepTxId] = useState('');
  const [depScreenshot, setDepScreenshot] = useState<string | null>(null);
  const [depLoading, setDepLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [showWithdraw, setShowWithdraw] = useState(false);
  const [wdMethod, setWdMethod] = useState('jazzcash');
  const [wdAmount, setWdAmount] = useState('');
  const [wdFullName, setWdFullName] = useState('');
  const [wdAccount, setWdAccount] = useState('');
  const [wdLoading, setWdLoading] = useState(false);

  const resetDeposit = () => { setDepAmount(''); setDepSenderName(''); setDepTxId(''); setDepScreenshot(null); setDepMethod('bank'); };
  const resetWithdraw = () => { setWdAmount(''); setWdFullName(''); setWdAccount(''); setWdMethod('jazzcash'); };

  const balance = userData?.balance ?? 0;
  const invested = userData?.investedAmount ?? 0;
  const totalEarnings = userData?.totalEarnings ?? 0;

  const allTx: TxItem[] = [
    ...deposits.map((d) => ({ ...d, txType: 'deposit' as const })),
    ...withdrawals.map((w) => ({ ...w, txType: 'withdrawal' as const })),
  ].sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));

  const displayData: TxItem[] =
    filter === 'all' ? allTx
    : filter === 'deposits' ? deposits.map((d) => ({ ...d, txType: 'deposit' as const }))
    : withdrawals.map((w) => ({ ...w, txType: 'withdrawal' as const }));

  const pickScreenshot = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Please allow photo access.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled && result.assets[0]) {
      setUploading(true);
      try {
        const url = await uploadScreenshot(result.assets[0].uri);
        setDepScreenshot(url);
      } catch {
        Alert.alert('Upload Failed', 'Could not upload screenshot.');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleDeposit = async () => {
    const amount = parseInt(depAmount);
    if (!amount || amount < MIN_AMOUNT) { Alert.alert('Invalid Amount', `Minimum deposit is Rs. ${MIN_AMOUNT.toLocaleString()}`); return; }
    setDepLoading(true);
    try {
      await submitDeposit(amount, depMethod, depScreenshot ?? undefined, undefined, depSenderName || undefined, depTxId || undefined);
      setShowDeposit(false); resetDeposit();
      Alert.alert('Submitted!', 'Your deposit request is under review.');
    } catch (err: any) { Alert.alert('Error', err.message); } finally { setDepLoading(false); }
  };

  const handleWithdraw = async () => {
    const amount = parseInt(wdAmount);
    if (!amount || amount < MIN_AMOUNT) { Alert.alert('Invalid Amount', `Minimum withdrawal is Rs. ${MIN_AMOUNT.toLocaleString()}`); return; }
    if (!wdFullName.trim()) { Alert.alert('Error', 'Please enter the full name on account.'); return; }
    if (!wdAccount.trim()) { Alert.alert('Error', 'Please enter your account number.'); return; }
    setWdLoading(true);
    try {
      await submitWithdrawal(amount, wdMethod, wdAccount.trim(), wdFullName.trim());
      setShowWithdraw(false); resetWithdraw();
      Alert.alert('Submitted!', 'Your withdrawal request is being processed.');
    } catch (err: any) { Alert.alert('Error', err.message); } finally { setWdLoading(false); }
  };

  const currentPayInfo = paymentInfo[depMethod];
  const wdMethodLabel = WD_METHODS.find(m => m.id === wdMethod)?.label ?? 'JazzCash';
  const accountLabel = wdMethod === 'bank' ? 'Account Number' : `${wdMethodLabel} Mobile Number`;
  const accountPlaceholder = wdMethod === 'bank' ? 'e.g. PK00XXXX...' : '03xx-xxxxxxx';
  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 0 : 90);

  return (
    <View style={styles.screen}>
      <AppHeader />

      <FlatList
        data={displayData}
        keyExtractor={(item) => item.id + item.txType}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad }}
        ListHeaderComponent={
          <View>
            <Text style={styles.pageTitle}>Wallet</Text>

            {/* Balance Card */}
            <View style={styles.balCard}>
              <Text style={styles.balLabel}>AVAILABLE BALANCE</Text>
              <Text style={styles.balVal}>Rs. {balance.toLocaleString()}</Text>
              <View style={styles.balActions}>
                <Pressable
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowDeposit(true); }}
                  style={({ pressed }) => [styles.balBtn, styles.balBtnOutline, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.balBtnOutlineText}>Deposit</Text>
                </Pressable>
                <Pressable
                  onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowWithdraw(true); }}
                  style={({ pressed }) => [styles.balBtn, styles.balBtnYellow, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <Ionicons name="remove-circle-outline" size={16} color="#0B1120" />
                  <Text style={styles.balBtnYellowText}>Withdraw</Text>
                </Pressable>
              </View>
            </View>

            {/* Stat Cards */}
            <View style={styles.statRow}>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>TOTAL INVESTED</Text>
                <Text style={styles.statVal}>Rs. {invested.toLocaleString()}</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statLabel}>TOTAL EARNED</Text>
                <Text style={[styles.statVal, { color: '#22C55E' }]}>Rs. {totalEarnings.toLocaleString()}</Text>
              </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterRow}>
              {(['all', 'deposits', 'withdrawals'] as FilterType[]).map((f) => (
                <Pressable key={f} onPress={() => setFilter(f)} style={[styles.filterBtn, filter === f && styles.filterBtnActive]}>
                  <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.recordCount}>{displayData.length} record{displayData.length !== 1 ? 's' : ''}</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="receipt-outline" size={40} color="#1E2D45" />
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        }
        renderItem={({ item }) => <TxRow item={item} />}
      />

      {/* ── DEPOSIT MODAL ── */}
      <Modal visible={showDeposit} transparent animationType="slide" onRequestClose={() => setShowDeposit(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Pressable onPress={() => { setShowDeposit(false); resetDeposit(); }} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.sheetTitle}>Deposit</Text>
              <View style={{ width: 36 }} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>CHOOSE PAYMENT METHOD</Text>
              <View style={styles.methodRow}>
                {DEP_METHODS.map((m) => (
                  <Pressable key={m.id} onPress={() => setDepMethod(m.id)} style={[styles.methodBtn, depMethod === m.id && styles.methodBtnActive]}>
                    <Ionicons name={m.icon as any} size={14} color={depMethod === m.id ? '#0B1120' : '#94A3B8'} />
                    <Text style={[styles.methodBtnText, depMethod === m.id && styles.methodBtnTextActive]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              {currentPayInfo ? (
                <View style={styles.payCard}>
                  <View style={styles.payCardRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.payCardName}>{currentPayInfo.accountName ?? 'Prime Returns'}</Text>
                      <Text style={styles.payCardBank}>{currentPayInfo.bankName ?? currentPayInfo.name ?? depMethod}</Text>
                      <Text style={styles.payCardIbanLabel}>Account / IBAN Number</Text>
                      <Text style={styles.payCardIban}>{currentPayInfo.iban ?? currentPayInfo.number ?? currentPayInfo.account ?? '—'}</Text>
                    </View>
                    <Pressable style={styles.copyIconBtn}><Ionicons name="copy-outline" size={20} color="#FFD700" /></Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.payCard}>
                  <Text style={styles.noInfoText}>Payment info not configured yet. Contact admin.</Text>
                </View>
              )}

              <Text style={styles.fieldLabel}>AMOUNT (PKR)</Text>
              <View style={styles.amtRow}>
                <Text style={styles.rsPrefix}>Rs.</Text>
                <TextInput style={styles.amtInput} placeholder="Enter amount (min 1,000)" placeholderTextColor="#94A3B8" keyboardType="numeric" value={depAmount} onChangeText={setDepAmount} />
              </View>
              <View style={styles.chips}>
                {DEP_QUICK.map((a) => (
                  <Pressable key={a} onPress={() => setDepAmount(String(a))} style={[styles.chip, depAmount === String(a) && styles.chipActive]}>
                    <Text style={[styles.chipText, depAmount === String(a) && styles.chipTextActive]}>{a >= 1000 ? `${a / 1000}K` : a}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>SENDER NAME / ACCOUNT</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput style={styles.inputField} placeholder="Name on the sending account" placeholderTextColor="#94A3B8" value={depSenderName} onChangeText={setDepSenderName} />
              </View>

              <Text style={styles.fieldLabel}>TRANSACTION ID / REFERENCE</Text>
              <View style={styles.inputRow}>
                <Ionicons name="pricetag-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput style={styles.inputField} placeholder="e.g. TRX12345678" placeholderTextColor="#94A3B8" value={depTxId} onChangeText={setDepTxId} />
              </View>

              <Text style={styles.fieldLabel}>PAYMENT SCREENSHOT</Text>
              <Pressable onPress={pickScreenshot} disabled={uploading} style={styles.screenshotBox}>
                {uploading
                  ? <ActivityIndicator color="#FFD700" />
                  : <>
                      <Ionicons name={depScreenshot ? 'checkmark-circle' : 'cloud-upload-outline'} size={28} color={depScreenshot ? '#22C55E' : '#94A3B8'} />
                      <Text style={[styles.screenshotText, depScreenshot && { color: '#22C55E' }]}>{depScreenshot ? 'Screenshot Uploaded ✓' : 'Tap to attach payment screenshot'}</Text>
                      {!depScreenshot && <Text style={styles.screenshotHint}>Recommended — helps speed up approval</Text>}
                    </>
                }
              </Pressable>

              <Pressable onPress={handleDeposit} disabled={depLoading} style={({ pressed }) => [{ opacity: pressed || depLoading ? 0.85 : 1, marginTop: 20, marginBottom: 8 }]}>
                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.submitBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {depLoading ? <ActivityIndicator color="#0B1120" /> : <><Ionicons name="arrow-down-circle-outline" size={18} color="#0B1120" /><Text style={styles.submitBtnText}>Submit Deposit · Rs. {(parseInt(depAmount) || 0).toLocaleString()}</Text></>}
                </LinearGradient>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── WITHDRAW MODAL ── */}
      <Modal visible={showWithdraw} transparent animationType="slide" onRequestClose={() => setShowWithdraw(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Pressable onPress={() => { setShowWithdraw(false); resetWithdraw(); }} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.sheetTitle}>Withdraw</Text>
              <View style={{ width: 36 }} />
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.wdBalCard}>
                <Text style={styles.wdBalLabel}>AVAILABLE BALANCE</Text>
                <Text style={styles.wdBalVal}>Rs. {balance.toLocaleString()}</Text>
              </View>

              <Text style={styles.fieldLabel}>WITHDRAW TO</Text>
              <View style={styles.methodRow}>
                {WD_METHODS.map((m) => (
                  <Pressable key={m.id} onPress={() => setWdMethod(m.id)} style={[styles.methodBtn, wdMethod === m.id && styles.methodBtnActive]}>
                    <Ionicons name={m.icon as any} size={14} color={wdMethod === m.id ? '#0B1120' : '#94A3B8'} />
                    <Text style={[styles.methodBtnText, wdMethod === m.id && styles.methodBtnTextActive]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>AMOUNT (PKR)</Text>
              <View style={styles.amtRow}>
                <Text style={styles.rsPrefix}>Rs.</Text>
                <TextInput style={[styles.amtInput, { flex: 1 }]} placeholder="Enter amount (min 1,000)" placeholderTextColor="#94A3B8" keyboardType="numeric" value={wdAmount} onChangeText={setWdAmount} />
                <Pressable onPress={() => setWdAmount(String(balance))} style={styles.maxBtn}><Text style={styles.maxBtnText}>MAX</Text></Pressable>
              </View>
              <Text style={styles.balBelow}>Balance: Rs. {balance.toLocaleString()}</Text>

              <Text style={styles.fieldLabel}>FULL NAME ON ACCOUNT</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput style={styles.inputField} placeholder="Full name as on account" placeholderTextColor="#94A3B8" value={wdFullName} onChangeText={setWdFullName} />
              </View>

              <Text style={styles.fieldLabel}>{accountLabel.toUpperCase()}</Text>
              <View style={styles.inputRow}>
                <Ionicons name="phone-portrait-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput style={styles.inputField} placeholder={accountPlaceholder} placeholderTextColor="#94A3B8" keyboardType={wdMethod === 'bank' ? 'default' : 'phone-pad'} value={wdAccount} onChangeText={setWdAccount} />
              </View>

              <View style={styles.infoNote}>
                <Ionicons name="information-circle-outline" size={16} color="#FFD700" />
                <Text style={styles.infoNoteText}>
                  {wdMethod === 'bank' ? 'Bank transfers are usually processed within 1-2 business days.' : 'Mobile wallet transfers are usually processed within a few hours.'}
                </Text>
              </View>

              <Pressable onPress={handleWithdraw} disabled={wdLoading} style={({ pressed }) => [{ opacity: pressed || wdLoading ? 0.85 : 1, marginTop: 20, marginBottom: 8 }]}>
                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.submitBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {wdLoading ? <ActivityIndicator color="#0B1120" /> : <><Ionicons name="arrow-up-circle-outline" size={18} color="#0B1120" /><Text style={styles.submitBtnText}>Request Withdrawal · Rs. {(parseInt(wdAmount) || 0).toLocaleString()}</Text></>}
                </LinearGradient>
              </Pressable>
              <Text style={styles.footNote}>The amount is deducted immediately. Refunded automatically if rejected.</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B1120' },
  pageTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', paddingHorizontal: 16, marginBottom: 16 },

  balCard: { marginHorizontal: 16, backgroundColor: '#131E35', borderRadius: 20, padding: 20, marginBottom: 12, borderWidth: 1, borderColor: '#1E2D45' },
  balLabel: { fontSize: 11, color: '#94A3B8', letterSpacing: 1, marginBottom: 8 },
  balVal: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', marginBottom: 18 },
  balActions: { flexDirection: 'row', gap: 10 },
  balBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, paddingVertical: 12 },
  balBtnOutline: { borderWidth: 1.5, borderColor: '#2A3A50' },
  balBtnOutlineText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  balBtnYellow: { backgroundColor: '#FFD700' },
  balBtnYellowText: { fontSize: 14, fontWeight: '700', color: '#0B1120' },

  statRow: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginBottom: 16 },
  statCard: { flex: 1, backgroundColor: '#131E35', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E2D45' },
  statLabel: { fontSize: 10, color: '#94A3B8', letterSpacing: 0.5, marginBottom: 6 },
  statVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },

  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 8 },
  filterBtn: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: '#131E35', borderWidth: 1, borderColor: '#1E2D45' },
  filterBtnActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  filterTextActive: { color: '#0B1120' },
  recordCount: { fontSize: 12, color: '#94A3B8', paddingHorizontal: 16, marginBottom: 10 },

  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginBottom: 8, backgroundColor: '#131E35', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#1E2D45' },
  txIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  txMid: { flex: 1 },
  txTitle: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', marginBottom: 4 },
  txSubRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  txDate: { fontSize: 12, color: '#94A3B8' },
  txAmount: { fontSize: 14, fontWeight: '700' },
  badge: { fontSize: 10, fontWeight: '700' },

  empty: { alignItems: 'center', paddingTop: 48, gap: 10 },
  emptyText: { fontSize: 14, color: '#94A3B8' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#0F1928', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 10, maxHeight: '92%' },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#2A3A50', alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },

  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  methodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  methodBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, backgroundColor: '#1A2740', borderRadius: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#1E2D45' },
  methodBtnActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  methodBtnText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
  methodBtnTextActive: { color: '#0B1120' },

  payCard: { backgroundColor: '#131E35', borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#1E2D45' },
  payCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  payCardName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  payCardBank: { fontSize: 13, fontWeight: '600', color: '#FFD700', marginBottom: 8 },
  payCardIbanLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  payCardIban: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
  copyIconBtn: { padding: 4 },
  noInfoText: { fontSize: 13, color: '#94A3B8', textAlign: 'center', paddingVertical: 8 },

  amtRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A2740', borderRadius: 14, borderWidth: 1, borderColor: '#1E2D45', paddingHorizontal: 14, marginBottom: 12 },
  rsPrefix: { fontSize: 16, fontWeight: '700', color: '#94A3B8', marginRight: 8 },
  amtInput: { color: '#FFFFFF', fontSize: 16, paddingVertical: 14, flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: { backgroundColor: '#1A2740', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: '#1E2D45' },
  chipActive: { backgroundColor: '#FFD70020', borderColor: '#FFD700' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  chipTextActive: { color: '#FFD700' },

  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A2740', borderRadius: 14, borderWidth: 1, borderColor: '#1E2D45', paddingHorizontal: 14, marginBottom: 12 },
  inputIcon: { marginRight: 8 },
  inputField: { flex: 1, color: '#FFFFFF', fontSize: 15, paddingVertical: 14 },

  screenshotBox: { backgroundColor: '#1A2740', borderRadius: 14, borderWidth: 1, borderColor: '#1E2D45', borderStyle: 'dashed', alignItems: 'center', paddingVertical: 20, gap: 6 },
  screenshotText: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  screenshotHint: { fontSize: 11, color: '#1E2D45' },

  wdBalCard: { backgroundColor: '#131E35', borderRadius: 14, padding: 16, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: '#1E2D45' },
  wdBalLabel: { fontSize: 11, color: '#94A3B8', letterSpacing: 1, marginBottom: 6 },
  wdBalVal: { fontSize: 28, fontWeight: '800', color: '#FFD700' },
  maxBtn: { backgroundColor: '#1E2D45', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginLeft: 8 },
  maxBtnText: { fontSize: 12, fontWeight: '700', color: '#FFD700' },
  balBelow: { fontSize: 12, color: '#94A3B8', marginBottom: 12, marginTop: -6 },

  infoNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#1A1500', borderRadius: 12, padding: 12, marginTop: 4, borderWidth: 1, borderColor: '#FFD70033' },
  infoNoteText: { flex: 1, fontSize: 13, color: '#FFD700', lineHeight: 18 },

  submitBtn: { borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  submitBtnText: { fontSize: 15, fontWeight: '700', color: '#0B1120' },
  footNote: { fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 10, marginBottom: 16, lineHeight: 18 },
});
