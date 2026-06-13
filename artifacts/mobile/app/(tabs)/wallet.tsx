import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { Deposit, MIN_AMOUNT, Withdrawal } from '@/lib/types';

type TabType = 'deposits' | 'withdrawals';

const METHODS = [
  { id: 'jazzcash', label: 'JazzCash', icon: 'phone-portrait-outline' },
  { id: 'easypaisa', label: 'EasyPaisa', icon: 'phone-portrait-outline' },
  { id: 'bank', label: 'Bank Transfer', icon: 'business-outline' },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    pending:  { bg: '#2A1F00', color: '#FFD700' },
    approved: { bg: '#0A2A14', color: '#22C55E' },
    rejected: { bg: '#2A0A0A', color: '#EF4444' },
  };
  const style = map[status] ?? map.pending;
  return (
    <View style={[styles.badge, { backgroundColor: style.bg }]}>
      <Text style={[styles.badgeText, { color: style.color }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

function TransactionRow({ item, type }: { item: Deposit | Withdrawal; type: TabType }) {
  const ts = item.createdAt?.toDate?.()?.toLocaleDateString() ?? '—';
  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: type === 'deposits' ? '#0A2A14' : '#2A0A0A' }]}>
        <Ionicons
          name={type === 'deposits' ? 'arrow-down-circle' : 'arrow-up-circle'}
          size={20}
          color={type === 'deposits' ? '#22C55E' : '#EF4444'}
        />
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txMethod}>{item.method} {(item as any).bankName ? `· ${(item as any).bankName}` : ''}</Text>
        <Text style={styles.txDate}>{ts}</Text>
      </View>
      <View style={styles.txRight}>
        <Text style={[styles.txAmount, { color: type === 'deposits' ? '#22C55E' : '#EF4444' }]}>
          {type === 'deposits' ? '+' : '-'}Rs. {item.amount.toLocaleString()}
        </Text>
        <StatusBadge status={item.status} />
      </View>
    </View>
  );
}

export default function WalletScreen() {
  const { userData, deposits, withdrawals, paymentInfo, submitDeposit, submitWithdrawal, uploadScreenshot } = useAuth();
  const [tab, setTab] = useState<TabType>('deposits');

  // Deposit modal state
  const [showDeposit, setShowDeposit] = useState(false);
  const [depMethod, setDepMethod] = useState('jazzcash');
  const [depAmount, setDepAmount] = useState('');
  const [depBank, setDepBank] = useState('');
  const [depScreenshot, setDepScreenshot] = useState<string | null>(null);
  const [depLoading, setDepLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Withdrawal modal state
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [wdMethod, setWdMethod] = useState('jazzcash');
  const [wdAmount, setWdAmount] = useState('');
  const [wdAccount, setWdAccount] = useState('');
  const [wdBank, setWdBank] = useState('');
  const [wdLoading, setWdLoading] = useState(false);

  const resetDeposit = () => {
    setDepAmount(''); setDepBank(''); setDepScreenshot(null); setDepMethod('jazzcash');
  };
  const resetWithdraw = () => {
    setWdAmount(''); setWdAccount(''); setWdBank(''); setWdMethod('jazzcash');
  };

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
        Alert.alert('Upload Failed', 'Could not upload screenshot. Try again.');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleDeposit = async () => {
    const amount = parseInt(depAmount);
    if (!amount || amount < MIN_AMOUNT) {
      Alert.alert('Invalid Amount', `Minimum deposit is Rs. ${MIN_AMOUNT.toLocaleString()}`);
      return;
    }
    setDepLoading(true);
    try {
      await submitDeposit(amount, depMethod, depScreenshot ?? undefined, depBank || undefined);
      setShowDeposit(false);
      resetDeposit();
      Alert.alert('Submitted!', 'Your deposit request is under review.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setDepLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const amount = parseInt(wdAmount);
    if (!amount || amount < MIN_AMOUNT) {
      Alert.alert('Invalid Amount', `Minimum withdrawal is Rs. ${MIN_AMOUNT.toLocaleString()}`);
      return;
    }
    if (!wdAccount.trim()) { Alert.alert('Error', 'Please enter your account number.'); return; }
    if (wdMethod === 'bank' && !wdBank.trim()) { Alert.alert('Error', 'Please enter your bank name.'); return; }
    setWdLoading(true);
    try {
      await submitWithdrawal(amount, wdMethod, wdAccount.trim(), wdBank || undefined);
      setShowWithdraw(false);
      resetWithdraw();
      Alert.alert('Submitted!', 'Your withdrawal request is being processed.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setWdLoading(false);
    }
  };

  const currentPaymentInfo = paymentInfo[depMethod];
  const data: (Deposit | Withdrawal)[] = tab === 'deposits' ? deposits : withdrawals;

  return (
    <View style={styles.container}>
      {/* Balance Card */}
      <LinearGradient colors={['#1A2740', '#131E35']} style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceVal}>Rs. {(userData?.balance ?? 0).toLocaleString()}</Text>
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowDeposit(true); }}
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.actionBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="arrow-down-circle" size={18} color="#0B1120" />
              <Text style={styles.actionBtnText}>Deposit</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowWithdraw(true); }}
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.85 : 1 }]}
          >
            <View style={styles.actionBtnOutline}>
              <Ionicons name="arrow-up-circle" size={18} color="#FFFFFF" />
              <Text style={styles.actionBtnOutlineText}>Withdraw</Text>
            </View>
          </Pressable>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['deposits', 'withdrawals'] as TabType[]).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tabBtn, tab === t && styles.tabBtnActive]}>
            <Text style={[styles.tabBtnText, tab === t && styles.tabBtnTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Transaction List */}
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.txList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="receipt-outline" size={40} color="#1E2D45" />
            <Text style={styles.emptyText}>No {tab} yet</Text>
          </View>
        }
        renderItem={({ item }) => <TransactionRow item={item} type={tab} />}
      />

      {/* Deposit Modal */}
      <Modal visible={showDeposit} transparent animationType="slide" onRequestClose={() => setShowDeposit(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Deposit Funds</Text>

              <Text style={styles.fieldLabel}>Payment Method</Text>
              <View style={styles.methodRow}>
                {METHODS.map((m) => (
                  <Pressable key={m.id} onPress={() => setDepMethod(m.id)} style={[styles.methodBtn, depMethod === m.id && styles.methodBtnActive]}>
                    <Text style={[styles.methodBtnText, depMethod === m.id && { color: '#FFD700' }]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              {currentPaymentInfo && (
                <View style={styles.payInfoBox}>
                  <Text style={styles.fieldLabel}>Send Payment To:</Text>
                  {Object.entries(currentPaymentInfo).map(([k, v]) => (
                    <View key={k} style={styles.payInfoRow}>
                      <Text style={styles.payInfoKey}>{k}</Text>
                      <Text style={styles.payInfoVal}>{String(v)}</Text>
                    </View>
                  ))}
                </View>
              )}

              {depMethod === 'bank' && (
                <>
                  <Text style={styles.fieldLabel}>Your Bank Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. HBL, MCB, UBL"
                    placeholderTextColor="#94A3B8"
                    value={depBank}
                    onChangeText={setDepBank}
                  />
                </>
              )}

              <Text style={styles.fieldLabel}>Amount (Rs.)</Text>
              <TextInput
                style={styles.input}
                placeholder={`Min. Rs. ${MIN_AMOUNT.toLocaleString()}`}
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={depAmount}
                onChangeText={setDepAmount}
              />

              <Text style={styles.fieldLabel}>Payment Screenshot</Text>
              <Pressable onPress={pickScreenshot} style={styles.uploadBtn} disabled={uploading}>
                {uploading
                  ? <ActivityIndicator color="#FFD700" />
                  : <>
                      <Ionicons name={depScreenshot ? 'checkmark-circle' : 'camera-outline'} size={20} color={depScreenshot ? '#22C55E' : '#94A3B8'} />
                      <Text style={[styles.uploadText, depScreenshot && { color: '#22C55E' }]}>
                        {depScreenshot ? 'Screenshot Uploaded ✓' : 'Upload Screenshot'}
                      </Text>
                    </>
                }
              </Pressable>

              <View style={styles.modalActions}>
                <Pressable onPress={() => { setShowDeposit(false); resetDeposit(); }} style={styles.cancelBtn}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={handleDeposit} disabled={depLoading} style={({ pressed }) => [{ opacity: pressed || depLoading ? 0.85 : 1, flex: 1 }]}>
                  <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.confirmBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    {depLoading ? <ActivityIndicator color="#0B1120" /> : <Text style={styles.confirmText}>Submit Deposit</Text>}
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Withdrawal Modal */}
      <Modal visible={showWithdraw} transparent animationType="slide" onRequestClose={() => setShowWithdraw(false)}>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.handle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Withdraw Funds</Text>
              <Text style={styles.availableText}>Available: Rs. {(userData?.balance ?? 0).toLocaleString()}</Text>

              <Text style={styles.fieldLabel}>Payment Method</Text>
              <View style={styles.methodRow}>
                {METHODS.map((m) => (
                  <Pressable key={m.id} onPress={() => setWdMethod(m.id)} style={[styles.methodBtn, wdMethod === m.id && styles.methodBtnActive]}>
                    <Text style={[styles.methodBtnText, wdMethod === m.id && { color: '#FFD700' }]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Amount (Rs.)</Text>
              <TextInput
                style={styles.input}
                placeholder={`Min. Rs. ${MIN_AMOUNT.toLocaleString()}`}
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={wdAmount}
                onChangeText={setWdAmount}
              />

              <Text style={styles.fieldLabel}>
                {wdMethod === 'bank' ? 'Account Number' : `Your ${METHODS.find((m) => m.id === wdMethod)?.label} Number`}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="03xxxxxxxxx"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                value={wdAccount}
                onChangeText={setWdAccount}
              />

              {wdMethod === 'bank' && (
                <>
                  <Text style={styles.fieldLabel}>Bank Name</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. HBL, MCB, UBL"
                    placeholderTextColor="#94A3B8"
                    value={wdBank}
                    onChangeText={setWdBank}
                  />
                </>
              )}

              <View style={styles.modalActions}>
                <Pressable onPress={() => { setShowWithdraw(false); resetWithdraw(); }} style={styles.cancelBtn}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </Pressable>
                <Pressable onPress={handleWithdraw} disabled={wdLoading} style={({ pressed }) => [{ opacity: pressed || wdLoading ? 0.85 : 1, flex: 1 }]}>
                  <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.confirmBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    {wdLoading ? <ActivityIndicator color="#0B1120" /> : <Text style={styles.confirmText}>Submit Withdrawal</Text>}
                  </LinearGradient>
                </Pressable>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  balanceCard: { margin: 16, borderRadius: 20, padding: 20 },
  balanceLabel: { fontSize: 12, color: '#94A3B8', marginBottom: 6, letterSpacing: 0.5 },
  balanceVal: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', marginBottom: 16 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1 },
  actionBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, paddingVertical: 12 },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: '#0B1120' },
  actionBtnOutline: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderRadius: 12, paddingVertical: 12, borderWidth: 1.5, borderColor: '#FFFFFF',
  },
  actionBtnOutlineText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 8, backgroundColor: '#131E35', borderRadius: 12, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  tabBtnActive: { backgroundColor: '#1E2D45' },
  tabBtnText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  tabBtnTextActive: { color: '#FFD700' },
  txList: { paddingHorizontal: 16, paddingBottom: 32 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#131E35', borderRadius: 14, padding: 14, marginBottom: 8 },
  txIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  txInfo: { flex: 1 },
  txMethod: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', marginBottom: 2, textTransform: 'capitalize' },
  txDate: { fontSize: 12, color: '#94A3B8' },
  txRight: { alignItems: 'flex-end', gap: 4 },
  txAmount: { fontSize: 14, fontWeight: '700' },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  emptyBox: { alignItems: 'center', paddingTop: 48, gap: 10 },
  emptyText: { fontSize: 14, color: '#94A3B8' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#131E35', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingTop: 12, maxHeight: '90%' },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#1E2D45', alignSelf: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  availableText: { fontSize: 13, color: '#94A3B8', marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.5, marginBottom: 6, marginTop: 14 },
  methodRow: { flexDirection: 'row', gap: 8 },
  methodBtn: { flex: 1, backgroundColor: '#1A2740', borderRadius: 10, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: '#1E2D45' },
  methodBtnActive: { borderColor: '#FFD700' },
  methodBtnText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
  payInfoBox: { backgroundColor: '#0B1120', borderRadius: 12, padding: 12, marginTop: 8 },
  payInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  payInfoKey: { fontSize: 12, color: '#94A3B8', textTransform: 'capitalize' },
  payInfoVal: { fontSize: 12, fontWeight: '600', color: '#FFD700' },
  input: {
    backgroundColor: '#1A2740', borderRadius: 12, borderWidth: 1,
    borderColor: '#1E2D45', color: '#FFFFFF', fontSize: 15,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: '#1A2740', borderRadius: 12, borderWidth: 1, borderColor: '#1E2D45',
    paddingVertical: 14, marginTop: 0,
  },
  uploadText: { fontSize: 14, color: '#94A3B8' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 8 },
  cancelBtn: { flex: 1, backgroundColor: '#1E2D45', borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  confirmBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  confirmText: { fontSize: 14, fontWeight: '700', color: '#0B1120' },
});
