import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { MIN_AMOUNT, PACKAGES } from '@/lib/types';

const QUICK_AMOUNTS = [1000, 5000, 10000, 25000, 50000];
const DEP_QUICK = [1000, 2000, 5000, 10000, 25000];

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

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export default function HomeScreen() {
  const { userData, deposits, withdrawals, paymentInfo, investAmount, submitDeposit, submitWithdrawal, uploadScreenshot } = useAuth();
  const insets = useSafeAreaInsets();

  const balance = userData?.balance ?? 0;
  const invested = userData?.investedAmount ?? 0;
  const rate = userData?.profitRate ?? 0.01;
  const totalEarnings = userData?.totalEarnings ?? 0;
  const packageCount = userData?.packageCount ?? 0;
  const dailyEarn = invested > 0 ? Math.floor(invested * rate) : 0;
  const monthlyEarn = Math.floor(invested * rate * 30);

  // Invest modal
  const [showInvest, setShowInvest] = useState(false);
  const [investAmt, setInvestAmt] = useState('');
  const [investLoading, setInvestLoading] = useState(false);

  // Deposit modal
  const [showDeposit, setShowDeposit] = useState(false);
  const [depMethod, setDepMethod] = useState('bank');
  const [depAmount, setDepAmount] = useState('');
  const [depSenderName, setDepSenderName] = useState('');
  const [depTxId, setDepTxId] = useState('');
  const [depScreenshot, setDepScreenshot] = useState<string | null>(null);
  const [depLoading, setDepLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Withdraw modal
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [wdMethod, setWdMethod] = useState('jazzcash');
  const [wdAmount, setWdAmount] = useState('');
  const [wdFullName, setWdFullName] = useState('');
  const [wdAccount, setWdAccount] = useState('');
  const [wdLoading, setWdLoading] = useState(false);

  const resetInvest = () => { setInvestAmt(''); };
  const resetDeposit = () => { setDepAmount(''); setDepSenderName(''); setDepTxId(''); setDepScreenshot(null); setDepMethod('bank'); };
  const resetWithdraw = () => { setWdAmount(''); setWdFullName(''); setWdAccount(''); setWdMethod('jazzcash'); };

  const handleInvest = async () => {
    const amount = parseInt(investAmt);
    if (!amount || amount < MIN_AMOUNT) {
      Alert.alert('Invalid Amount', `Minimum investment is Rs. ${MIN_AMOUNT.toLocaleString()}`);
      return;
    }
    if (amount > balance) {
      Alert.alert('Insufficient Balance', `You only have Rs. ${balance.toLocaleString()} available.`);
      return;
    }
    setInvestLoading(true);
    try {
      await investAmount(amount);
      setShowInvest(false);
      resetInvest();
      Alert.alert('Invested!', `Rs. ${amount.toLocaleString()} is now earning ${(rate * 100).toFixed(0)}% daily.`);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setInvestLoading(false);
    }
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
      await submitDeposit(amount, depMethod, depScreenshot ?? undefined, undefined, depSenderName || undefined, depTxId || undefined);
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
    if (!wdFullName.trim()) { Alert.alert('Error', 'Please enter the full name on account.'); return; }
    if (!wdAccount.trim()) { Alert.alert('Error', 'Please enter your account number.'); return; }
    setWdLoading(true);
    try {
      await submitWithdrawal(amount, wdMethod, wdAccount.trim(), wdFullName.trim());
      setShowWithdraw(false);
      resetWithdraw();
      Alert.alert('Submitted!', 'Your withdrawal request is being processed.');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setWdLoading(false);
    }
  };

  const investNum = parseInt(investAmt) || 0;
  const projectedDaily = invested > 0 ? Math.floor((invested + investNum) * rate) : Math.floor(investNum * rate);
  const projectedMonthly = projectedDaily * 30;

  const currentPayInfo = paymentInfo[depMethod];

  const bottomPad = insets.bottom + (Platform.OS === 'web' ? 0 : 90);

  const wdNum = parseInt(wdAmount) || 0;
  const wdMethodLabel = WD_METHODS.find(m => m.id === wdMethod)?.label ?? 'JazzCash';
  const accountLabel = wdMethod === 'bank' ? 'Account Number' : `${wdMethodLabel} Mobile Number`;
  const accountPlaceholder = wdMethod === 'bank' ? 'e.g. PK00XXXX...' : '03xx-xxxxxxx';

  return (
    <View style={styles.screen}>
      <AppHeader />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <Text style={styles.greetSmall}>{greeting()}</Text>
        <Text style={styles.greetName}>{userData?.displayName?.split(' ')[0] ?? 'User'}</Text>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
          <Text style={styles.balanceVal}>Rs. {balance.toLocaleString()}</Text>
          <View style={styles.balanceActions}>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowDeposit(true); }}
              style={({ pressed }) => [styles.actionBtn, styles.actionBtnOutline, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="add-circle-outline" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnOutlineText}>Deposit</Text>
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowWithdraw(true); }}
              style={({ pressed }) => [styles.actionBtn, styles.actionBtnYellow, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="remove-circle-outline" size={16} color="#0B1120" />
              <Text style={styles.actionBtnYellowText}>Withdraw</Text>
            </Pressable>
            <Pressable
              onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowInvest(true); }}
              style={({ pressed }) => [styles.actionBtn, styles.actionBtnOutline, { opacity: pressed ? 0.8 : 1 }]}
            >
              <Ionicons name="trending-up-outline" size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnOutlineText}>Invest</Text>
            </Pressable>
          </View>
        </View>

        {/* 4 Stat Cards — explicit rows to fix scroll height on web */}
        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="trending-up" size={20} color="#60A5FA" />
              <Text style={styles.statVal}>Rs. {invested.toLocaleString()}</Text>
              <Text style={styles.statLabel}>TOTAL INVESTED</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash-outline" size={20} color="#FFD700" />
              <Text style={[styles.statVal, { color: '#FFD700' }]}>Rs. {totalEarnings.toLocaleString()}</Text>
              <Text style={styles.statLabel}>TOTAL EARNINGS</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="gift-outline" size={20} color="#A78BFA" />
              <Text style={styles.statVal}>{packageCount}</Text>
              <Text style={styles.statLabel}>ACTIVE PACKAGES</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="flash-outline" size={20} color="#22C55E" />
              <Text style={[styles.statVal, { color: '#22C55E' }]}>Rs. {dailyEarn.toLocaleString()}</Text>
              <Text style={styles.statLabel}>DAILY EARNING</Text>
            </View>
          </View>
        </View>

        {/* Boost section */}
        <View style={styles.boostHeader}>
          <Text style={styles.boostTitle}>Boost your daily profit</Text>
          <Pressable onPress={() => router.push('/(tabs)/packages')} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pkgScroll}>
          {PACKAGES.map((pkg) => (
            <Pressable
              key={pkg.id}
              onPress={() => router.push('/(tabs)/packages')}
              style={({ pressed }) => [styles.pkgMiniCard, { opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={styles.pkgMiniTier}>{pkg.name.toLowerCase()}</Text>
              <Text style={styles.pkgMiniRate}>{pkg.label}</Text>
              <Text style={styles.pkgMiniDaily}>daily</Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>

      {/* ── INVEST MODAL ── */}
      <Modal visible={showInvest} transparent animationType="slide" onRequestClose={() => setShowInvest(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Pressable onPress={() => { setShowInvest(false); resetInvest(); }} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.sheetTitle}>Invest</Text>
              <View style={{ width: 36 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.investInfoCard}>
                <View style={styles.investInfoRow}>
                  <Ionicons name="trending-up" size={16} color="#FFD700" />
                  <Text style={styles.investInfoTitle}>{(rate * 100).toFixed(0)}% daily profit</Text>
                </View>
                <Text style={styles.investInfoSub}>Earn fixed daily returns on your invested capital. Buy packages to boost the rate.</Text>
              </View>

              <View style={styles.projRow}>
                <View style={styles.projItem}>
                  <Text style={styles.projLabel}>CURRENT DAILY</Text>
                  <Text style={styles.projVal}>Rs. {projectedDaily.toLocaleString()}</Text>
                </View>
                <View style={styles.projItem}>
                  <Text style={styles.projLabel}>CURRENT MONTHLY</Text>
                  <Text style={styles.projVal}>Rs. {projectedMonthly.toLocaleString()}</Text>
                </View>
              </View>
              <Text style={styles.walletBal}>Wallet balance: <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Rs. {balance.toLocaleString()}</Text></Text>

              <View style={styles.amountInputRow}>
                <Text style={styles.rsPrefix}>Rs.</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="Enter investment amount"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={investAmt}
                  onChangeText={setInvestAmt}
                />
              </View>

              <View style={styles.quickChips}>
                {QUICK_AMOUNTS.map((a) => (
                  <Pressable key={a} onPress={() => setInvestAmt(String(a))} style={[styles.chip, investAmt === String(a) && styles.chipActive]}>
                    <Text style={[styles.chipText, investAmt === String(a) && styles.chipTextActive]}>
                      {a >= 1000 ? `${a / 1000}K` : a}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable onPress={handleInvest} disabled={investLoading} style={({ pressed }) => [{ opacity: pressed || investLoading ? 0.85 : 1 }]}>
                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.submitBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {investLoading
                    ? <ActivityIndicator color="#0B1120" />
                    : <>
                        <Ionicons name="trending-up" size={18} color="#0B1120" />
                        <Text style={styles.submitBtnText}>Invest Rs. {investNum.toLocaleString()}</Text>
                      </>
                  }
                </LinearGradient>
              </Pressable>
              <Text style={styles.footNote}>Investments are deducted from your wallet. Daily profits accrue automatically every 24 hours.</Text>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
                  <Pressable
                    key={m.id}
                    onPress={() => setDepMethod(m.id)}
                    style={[styles.methodBtn, depMethod === m.id && styles.methodBtnActive]}
                  >
                    <Ionicons name={m.icon as any} size={14} color={depMethod === m.id ? '#0B1120' : '#94A3B8'} />
                    <Text style={[styles.methodBtnText, depMethod === m.id && styles.methodBtnTextActive]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              {currentPayInfo ? (
                <View style={styles.payCard}>
                  <View style={styles.payCardTop}>
                    <View>
                      <Text style={styles.payCardName}>{currentPayInfo.accountName ?? 'Prime Returns'}</Text>
                      <Text style={styles.payCardBank}>{currentPayInfo.bankName ?? currentPayInfo.name ?? depMethod}</Text>
                      <Text style={styles.payCardIbanLabel}>Account / IBAN Number</Text>
                      <Text style={styles.payCardIban}>{currentPayInfo.iban ?? currentPayInfo.number ?? currentPayInfo.account ?? '—'}</Text>
                    </View>
                    <Pressable style={styles.copyIconBtn} onPress={() => {}}>
                      <Ionicons name="copy-outline" size={20} color="#FFD700" />
                    </Pressable>
                  </View>
                </View>
              ) : (
                <View style={styles.payCard}>
                  <Text style={styles.noInfoText}>Payment info not configured yet. Contact admin.</Text>
                </View>
              )}

              <Text style={styles.fieldLabel}>AMOUNT (PKR)</Text>
              <View style={styles.amountInputRow}>
                <Text style={styles.rsPrefix}>Rs.</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="Enter amount (min 1,000)"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={depAmount}
                  onChangeText={setDepAmount}
                />
              </View>
              <View style={styles.quickChips}>
                {DEP_QUICK.map((a) => (
                  <Pressable key={a} onPress={() => setDepAmount(String(a))} style={[styles.chip, depAmount === String(a) && styles.chipActive]}>
                    <Text style={[styles.chipText, depAmount === String(a) && styles.chipTextActive]}>
                      {a >= 1000 ? `${a / 1000}K` : a}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>SENDER NAME / ACCOUNT</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputField}
                  placeholder="Name on the sending account"
                  placeholderTextColor="#94A3B8"
                  value={depSenderName}
                  onChangeText={setDepSenderName}
                />
              </View>

              <Text style={styles.fieldLabel}>TRANSACTION ID / REFERENCE</Text>
              <View style={styles.inputRow}>
                <Ionicons name="pricetag-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputField}
                  placeholder="e.g. TRX12345678"
                  placeholderTextColor="#94A3B8"
                  value={depTxId}
                  onChangeText={setDepTxId}
                />
              </View>

              <Text style={styles.fieldLabel}>PAYMENT SCREENSHOT</Text>
              <Pressable onPress={pickScreenshot} disabled={uploading} style={styles.screenshotBox}>
                {uploading
                  ? <ActivityIndicator color="#FFD700" />
                  : <>
                      <Ionicons name={depScreenshot ? 'checkmark-circle' : 'cloud-upload-outline'} size={28} color={depScreenshot ? '#22C55E' : '#94A3B8'} />
                      <Text style={[styles.screenshotText, depScreenshot && { color: '#22C55E' }]}>
                        {depScreenshot ? 'Screenshot Uploaded ✓' : 'Tap to attach payment screenshot'}
                      </Text>
                      {!depScreenshot && <Text style={styles.screenshotHint}>Recommended — helps speed up approval</Text>}
                    </>
                }
              </Pressable>

              <Pressable onPress={handleDeposit} disabled={depLoading} style={({ pressed }) => [{ opacity: pressed || depLoading ? 0.85 : 1, marginTop: 20, marginBottom: 8 }]}>
                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.submitBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {depLoading
                    ? <ActivityIndicator color="#0B1120" />
                    : <>
                        <Ionicons name="arrow-down-circle-outline" size={18} color="#0B1120" />
                        <Text style={styles.submitBtnText}>Submit Deposit · Rs. {(parseInt(depAmount) || 0).toLocaleString()}</Text>
                      </>
                  }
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
                  <Pressable
                    key={m.id}
                    onPress={() => setWdMethod(m.id)}
                    style={[styles.methodBtn, wdMethod === m.id && styles.methodBtnActive]}
                  >
                    <Ionicons name={m.icon as any} size={14} color={wdMethod === m.id ? '#0B1120' : '#94A3B8'} />
                    <Text style={[styles.methodBtnText, wdMethod === m.id && styles.methodBtnTextActive]}>{m.label}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>AMOUNT (PKR)</Text>
              <View style={styles.amountInputRow}>
                <Text style={styles.rsPrefix}>Rs.</Text>
                <TextInput
                  style={[styles.amountInput, { flex: 1 }]}
                  placeholder="Enter amount (min 1,000)"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={wdAmount}
                  onChangeText={setWdAmount}
                />
                <Pressable onPress={() => setWdAmount(String(balance))} style={styles.maxBtn}>
                  <Text style={styles.maxBtnText}>MAX</Text>
                </Pressable>
              </View>
              <Text style={styles.balBelow}>Balance: Rs. {balance.toLocaleString()}</Text>

              <Text style={styles.fieldLabel}>FULL NAME ON ACCOUNT</Text>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputField}
                  placeholder="Full name as on account"
                  placeholderTextColor="#94A3B8"
                  value={wdFullName}
                  onChangeText={setWdFullName}
                />
              </View>

              <Text style={styles.fieldLabel}>{accountLabel.toUpperCase()}</Text>
              <View style={styles.inputRow}>
                <Ionicons name="phone-portrait-outline" size={16} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.inputField}
                  placeholder={accountPlaceholder}
                  placeholderTextColor="#94A3B8"
                  keyboardType={wdMethod === 'bank' ? 'default' : 'phone-pad'}
                  value={wdAccount}
                  onChangeText={setWdAccount}
                />
              </View>

              <View style={styles.infoNote}>
                <Ionicons name="information-circle-outline" size={16} color="#FFD700" />
                <Text style={styles.infoNoteText}>
                  {wdMethod === 'bank'
                    ? 'Bank transfers are usually processed within 1-2 business days.'
                    : 'Mobile wallet transfers are usually processed within a few hours.'}
                </Text>
              </View>

              <Pressable onPress={handleWithdraw} disabled={wdLoading} style={({ pressed }) => [{ opacity: pressed || wdLoading ? 0.85 : 1, marginTop: 20, marginBottom: 8 }]}>
                <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.submitBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                  {wdLoading
                    ? <ActivityIndicator color="#0B1120" />
                    : <>
                        <Ionicons name="arrow-up-circle-outline" size={18} color="#0B1120" />
                        <Text style={styles.submitBtnText}>Request Withdrawal · Rs. {wdNum.toLocaleString()}</Text>
                      </>
                  }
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
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  greetSmall: { fontSize: 14, color: '#94A3B8', marginTop: 8, marginBottom: 4 },
  greetName: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginBottom: 18 },

  balanceCard: {
    backgroundColor: '#131E35',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E2D45',
  },
  balanceLabel: { fontSize: 11, color: '#94A3B8', letterSpacing: 1, marginBottom: 8 },
  balanceVal: { fontSize: 34, fontWeight: '800', color: '#FFFFFF', marginBottom: 20 },
  balanceActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 5,
    borderRadius: 12, paddingVertical: 11,
  },
  actionBtnOutline: { borderWidth: 1.5, borderColor: '#2A3A50' },
  actionBtnOutlineText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  actionBtnYellow: { backgroundColor: '#FFD700' },
  actionBtnYellowText: { fontSize: 13, fontWeight: '700', color: '#0B1120' },

  statsGrid: { gap: 10, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1, backgroundColor: '#131E35',
    borderRadius: 16, padding: 14, gap: 6,
    borderWidth: 1, borderColor: '#1E2D45',
  },
  statVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: 10, color: '#94A3B8', letterSpacing: 0.5 },

  boostHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  boostTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  seeAll: { fontSize: 13, color: '#FFD700', fontWeight: '600' },
  pkgScroll: { gap: 10, paddingBottom: 8 },
  pkgMiniCard: {
    backgroundColor: '#131E35', borderRadius: 14,
    padding: 14, width: 100,
    borderWidth: 1, borderColor: '#1E2D45',
    alignItems: 'flex-start',
  },
  pkgMiniTier: { fontSize: 11, color: '#94A3B8', marginBottom: 6 },
  pkgMiniRate: { fontSize: 26, fontWeight: '800', color: '#FFD700' },
  pkgMiniDaily: { fontSize: 11, color: '#94A3B8', marginTop: 2 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#0F1928',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 20, paddingTop: 10,
    maxHeight: '92%',
  },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#2A3A50', alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  sheetTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', textAlign: 'center' },

  investInfoCard: {
    backgroundColor: '#1A2740', borderRadius: 14,
    padding: 14, marginBottom: 20,
    borderWidth: 1, borderColor: '#FFD70033',
  },
  investInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  investInfoTitle: { fontSize: 15, fontWeight: '700', color: '#FFD700' },
  investInfoSub: { fontSize: 13, color: '#94A3B8', lineHeight: 18 },
  projRow: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  projItem: { flex: 1 },
  projLabel: { fontSize: 10, color: '#94A3B8', letterSpacing: 0.5, marginBottom: 4 },
  projVal: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  walletBal: { fontSize: 13, color: '#94A3B8', marginBottom: 16 },

  amountInputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1A2740', borderRadius: 14,
    borderWidth: 1, borderColor: '#1E2D45',
    paddingHorizontal: 14, marginBottom: 12,
  },
  rsPrefix: { fontSize: 16, fontWeight: '700', color: '#94A3B8', marginRight: 8 },
  amountInput: { flex: 1, color: '#FFFFFF', fontSize: 16, paddingVertical: 14 },

  quickChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    backgroundColor: '#1A2740', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 9,
    borderWidth: 1, borderColor: '#1E2D45',
  },
  chipActive: { backgroundColor: '#FFD70020', borderColor: '#FFD700' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  chipTextActive: { color: '#FFD700' },

  submitBtn: { borderRadius: 16, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  submitBtnText: { fontSize: 16, fontWeight: '700', color: '#0B1120' },
  footNote: { fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 10, marginBottom: 16, lineHeight: 18 },

  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  methodRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  methodBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5,
    backgroundColor: '#1A2740', borderRadius: 12,
    paddingVertical: 10, borderWidth: 1, borderColor: '#1E2D45',
  },
  methodBtnActive: { backgroundColor: '#FFD700', borderColor: '#FFD700' },
  methodBtnText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
  methodBtnTextActive: { color: '#0B1120' },

  payCard: {
    backgroundColor: '#131E35', borderRadius: 14,
    padding: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#1E2D45',
  },
  payCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  payCardName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF', marginBottom: 2 },
  payCardBank: { fontSize: 13, fontWeight: '600', color: '#FFD700', marginBottom: 8 },
  payCardIbanLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 4 },
  payCardIban: { fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
  copyIconBtn: { padding: 4 },
  noInfoText: { fontSize: 13, color: '#94A3B8', textAlign: 'center', paddingVertical: 8 },

  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1A2740', borderRadius: 14,
    borderWidth: 1, borderColor: '#1E2D45',
    paddingHorizontal: 14, marginBottom: 12,
  },
  inputIcon: { marginRight: 8 },
  inputField: { flex: 1, color: '#FFFFFF', fontSize: 15, paddingVertical: 14 },

  screenshotBox: {
    backgroundColor: '#1A2740', borderRadius: 14,
    borderWidth: 1, borderColor: '#1E2D45',
    borderStyle: 'dashed',
    alignItems: 'center', paddingVertical: 20, gap: 6,
  },
  screenshotText: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  screenshotHint: { fontSize: 11, color: '#1E2D45' },

  wdBalCard: {
    backgroundColor: '#131E35', borderRadius: 14,
    padding: 16, marginBottom: 16, alignItems: 'center',
    borderWidth: 1, borderColor: '#1E2D45',
  },
  wdBalLabel: { fontSize: 11, color: '#94A3B8', letterSpacing: 1, marginBottom: 6 },
  wdBalVal: { fontSize: 28, fontWeight: '800', color: '#FFD700' },
  maxBtn: { backgroundColor: '#1E2D45', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginLeft: 8 },
  maxBtnText: { fontSize: 12, fontWeight: '700', color: '#FFD700' },
  balBelow: { fontSize: 12, color: '#94A3B8', marginBottom: 12, marginTop: -6 },

  infoNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#1A1500', borderRadius: 12,
    padding: 12, marginTop: 4,
    borderWidth: 1, borderColor: '#FFD70033',
  },
  infoNoteText: { flex: 1, fontSize: 13, color: '#FFD700', lineHeight: 18 },
});
