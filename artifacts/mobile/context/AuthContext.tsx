import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';

import { auth, db, storage } from '@/lib/firebase';
import { Deposit, MIN_AMOUNT, NotificationItem, Package, UserData, Withdrawal } from '@/lib/types';

interface AuthContextType {
  user: FirebaseUser | null;
  userData: UserData | null;
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  notifications: NotificationItem[];
  paymentInfo: Record<string, any>;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, referralCode?: string) => Promise<void>;
  logout: () => Promise<void>;
  buyPackage: (pkg: Package) => Promise<void>;
  investAmount: (amount: number) => Promise<void>;
  submitDeposit: (
    amount: number,
    method: string,
    screenshotUrl?: string,
    bankName?: string,
    senderName?: string,
    txId?: string
  ) => Promise<void>;
  submitWithdrawal: (
    amount: number,
    method: string,
    accountNumber: string,
    fullName?: string,
    bankName?: string
  ) => Promise<void>;
  uploadScreenshot: (uri: string) => Promise<string>;
  markNotificationsRead: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

function generateReferralCode(uid: string): string {
  return ('PR' + uid.substring(0, 6)).toUpperCase();
}

function todayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [paymentInfo, setPaymentInfo] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  const unsubscribers = useRef<Array<() => void>>([]);

  const cleanupListeners = useCallback(() => {
    unsubscribers.current.forEach((unsub) => unsub());
    unsubscribers.current = [];
  }, []);

  const creditDailyProfit = useCallback(async (uid: string, data: UserData) => {
    const today = todayString();
    if (data.lastProfitDate === today || data.investedAmount <= 0) return;

    const profit = Math.floor(data.investedAmount * data.profitRate);
    if (profit <= 0) return;

    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      balance: data.balance + profit,
      totalEarnings: (data.totalEarnings ?? 0) + profit,
      lastProfitDate: today,
    });

    await addDoc(collection(db, 'notifications'), {
      userId: uid,
      title: 'Daily Profit Credited 💰',
      body: `Rs. ${profit.toLocaleString()} added to your balance (${(data.profitRate * 100).toFixed(0)}% daily rate).`,
      type: 'profit',
      read: false,
      createdAt: serverTimestamp(),
    });
  }, []);

  const setupListeners = useCallback((uid: string) => {
    cleanupListeners();
    const unsubs: Array<() => void> = [];

    const userRef = doc(db, 'users', uid);
    const unsubUser = onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserData;
        setUserData(data);
        creditDailyProfit(uid, data);
      }
    });
    unsubs.push(unsubUser);

    const depositsQ = query(collection(db, 'deposits'), where('userId', '==', uid));
    const unsubDeposits = onSnapshot(depositsQ, async (snap) => {
      const items: Deposit[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Deposit));
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setDeposits(items);

      for (const change of snap.docChanges()) {
        if (change.type !== 'modified') continue;
        const deposit = { id: change.doc.id, ...change.doc.data() } as Deposit;

        if (deposit.status === 'approved' && !deposit.processed) {
          const depositRef = doc(db, 'deposits', deposit.id);
          await updateDoc(depositRef, { processed: true });

          const freshUser = await getDoc(userRef);
          if (freshUser.exists()) {
            const fd = freshUser.data() as UserData;
            await updateDoc(userRef, { balance: fd.balance + deposit.amount });
          }

          await addDoc(collection(db, 'notifications'), {
            userId: uid,
            title: 'Deposit Approved ✅',
            body: `Rs. ${deposit.amount.toLocaleString()} has been credited to your balance.`,
            type: 'deposit',
            read: false,
            createdAt: serverTimestamp(),
          });
        }
      }
    });
    unsubs.push(unsubDeposits);

    const withdrawalsQ = query(collection(db, 'withdrawals'), where('userId', '==', uid));
    const unsubWithdrawals = onSnapshot(withdrawalsQ, async (snap) => {
      const items: Withdrawal[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Withdrawal));
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setWithdrawals(items);

      for (const change of snap.docChanges()) {
        if (change.type !== 'modified') continue;
        const wd = { id: change.doc.id, ...change.doc.data() } as Withdrawal;

        if (wd.status === 'rejected' && !wd.processed) {
          const wdRef = doc(db, 'withdrawals', wd.id);
          await updateDoc(wdRef, { processed: true });

          const freshUser = await getDoc(userRef);
          if (freshUser.exists()) {
            const fd = freshUser.data() as UserData;
            await updateDoc(userRef, { balance: fd.balance + wd.amount });
          }

          await addDoc(collection(db, 'notifications'), {
            userId: uid,
            title: 'Withdrawal Rejected',
            body: `Your withdrawal of Rs. ${wd.amount.toLocaleString()} was rejected. Amount refunded.`,
            type: 'withdrawal',
            read: false,
            createdAt: serverTimestamp(),
          });
        } else if (wd.status === 'approved' && !wd.processed) {
          const wdRef = doc(db, 'withdrawals', wd.id);
          await updateDoc(wdRef, { processed: true });

          await addDoc(collection(db, 'notifications'), {
            userId: uid,
            title: 'Withdrawal Processed ✅',
            body: `Your withdrawal of Rs. ${wd.amount.toLocaleString()} has been sent to your account.`,
            type: 'withdrawal',
            read: false,
            createdAt: serverTimestamp(),
          });
        }
      }
    });
    unsubs.push(unsubWithdrawals);

    const notifQ = query(collection(db, 'notifications'), where('userId', '==', uid));
    const unsubNotif = onSnapshot(notifQ, (snap) => {
      const items: NotificationItem[] = snap.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationItem));
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      setNotifications(items);
    });
    unsubs.push(unsubNotif);

    const paymentQ = collection(db, 'paymentInfo');
    const unsubPayment = onSnapshot(paymentQ, (snap) => {
      const info: Record<string, any> = {};
      snap.docs.forEach((d) => { info[d.id] = d.data(); });
      setPaymentInfo(info);
    });
    unsubs.push(unsubPayment);

    unsubscribers.current = unsubs;
  }, [cleanupListeners, creditDailyProfit]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setupListeners(firebaseUser.uid);
      } else {
        cleanupListeners();
        setUserData(null);
        setDeposits([]);
        setWithdrawals([]);
        setNotifications([]);
        setPaymentInfo({});
      }
      setLoading(false);
    });
    return unsub;
  }, [setupListeners, cleanupListeners]);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email: string, password: string, name: string, referralCode?: string) => {
    const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);

    let referredBy: string | null = null;
    if (referralCode) {
      const q = query(collection(db, 'users'), where('referralCode', '==', referralCode.toUpperCase()));
      const snap = await getDocs(q);
      if (!snap.empty) {
        referredBy = snap.docs[0].id;
      }
    }

    const newUserData: Omit<UserData, 'uid'> = {
      email,
      displayName: name,
      balance: 0,
      investedAmount: 0,
      profitRate: 0.01,
      totalEarnings: 0,
      packageCount: 0,
      referralCode: generateReferralCode(newUser.uid),
      referredBy,
      referralEarnings: 0,
      referredCount: 0,
      lastProfitDate: null,
      firstPackageBought: false,
      createdAt: serverTimestamp(),
    };

    const userRef = doc(db, 'users', newUser.uid);
    await setDoc(userRef, { uid: newUser.uid, ...newUserData });

    if (referredBy) {
      const referrerRef = doc(db, 'users', referredBy);
      const referrerDoc = await getDoc(referrerRef);
      if (referrerDoc.exists()) {
        const rd = referrerDoc.data() as UserData;
        await updateDoc(referrerRef, { referredCount: rd.referredCount + 1 });
      }
    }

    await addDoc(collection(db, 'notifications'), {
      userId: newUser.uid,
      title: 'Welcome to Prime Returns! 🎉',
      body: 'Your account is ready. Deposit funds and start earning daily profits.',
      type: 'welcome',
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const logout = async () => {
    cleanupListeners();
    await signOut(auth);
  };

  const buyPackage = async (pkg: Package) => {
    if (!user || !userData) throw new Error('Not authenticated');
    if (userData.balance < pkg.price) throw new Error('Insufficient balance');

    const userRef = doc(db, 'users', user.uid);
    const isFirst = !userData.firstPackageBought;
    const cashback = isFirst ? Math.floor(pkg.price * 0.5) : 0;
    const newRate = Math.max(userData.profitRate, pkg.dailyRate);

    await updateDoc(userRef, {
      balance: userData.balance - pkg.price + cashback,
      investedAmount: userData.investedAmount + pkg.price,
      profitRate: newRate,
      packageCount: (userData.packageCount ?? 0) + 1,
      firstPackageBought: true,
      lastProfitDate: null,
    });

    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: `${pkg.name} Package Activated 🚀`,
      body: isFirst
        ? `Rs. ${cashback.toLocaleString()} cashback credited! Now earning ${pkg.label} daily.`
        : `You're now earning ${pkg.label} daily on your investments.`,
      type: 'package',
      read: false,
      createdAt: serverTimestamp(),
    });

    if (isFirst && userData.referredBy) {
      const referralBonus = Math.floor(pkg.price * 0.05);
      const referrerRef = doc(db, 'users', userData.referredBy);
      const referrerDoc = await getDoc(referrerRef);
      if (referrerDoc.exists()) {
        const rd = referrerDoc.data() as UserData;
        await updateDoc(referrerRef, {
          balance: rd.balance + referralBonus,
          referralEarnings: (rd.referralEarnings ?? 0) + referralBonus,
        });
        await addDoc(collection(db, 'notifications'), {
          userId: userData.referredBy,
          title: 'Referral Bonus! 🎁',
          body: `You earned Rs. ${referralBonus.toLocaleString()} from your referral.`,
          type: 'referral',
          read: false,
          createdAt: serverTimestamp(),
        });
      }
    }
  };

  const investAmount = async (amount: number) => {
    if (!user || !userData) throw new Error('Not authenticated');
    if (userData.balance < amount) throw new Error('Insufficient balance');
    if (amount < MIN_AMOUNT) throw new Error(`Minimum investment is Rs. ${MIN_AMOUNT.toLocaleString()}`);

    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, {
      balance: userData.balance - amount,
      investedAmount: userData.investedAmount + amount,
      lastProfitDate: null,
    });

    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: 'Funds Invested 📈',
      body: `Rs. ${amount.toLocaleString()} added to your investment pool at ${(userData.profitRate * 100).toFixed(0)}% daily.`,
      type: 'invest',
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const submitDeposit = async (
    amount: number,
    method: string,
    screenshotUrl?: string,
    bankName?: string,
    senderName?: string,
    txId?: string
  ) => {
    if (!user) throw new Error('Not authenticated');
    await addDoc(collection(db, 'deposits'), {
      userId: user.uid,
      amount,
      method,
      ...(screenshotUrl ? { screenshotUrl } : {}),
      ...(bankName ? { bankName } : {}),
      ...(senderName ? { senderName } : {}),
      ...(txId ? { txId } : {}),
      status: 'pending',
      processed: false,
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: 'Deposit Submitted',
      body: `Your deposit of Rs. ${amount.toLocaleString()} via ${method} is under review.`,
      type: 'deposit',
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const submitWithdrawal = async (
    amount: number,
    method: string,
    accountNumber: string,
    fullName?: string,
    bankName?: string
  ) => {
    if (!user || !userData) throw new Error('Not authenticated');
    if (userData.balance < amount) throw new Error('Insufficient balance');

    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { balance: userData.balance - amount });

    await addDoc(collection(db, 'withdrawals'), {
      userId: user.uid,
      amount,
      method,
      accountNumber,
      ...(fullName ? { fullName } : {}),
      ...(bankName ? { bankName } : {}),
      status: 'pending',
      processed: false,
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'notifications'), {
      userId: user.uid,
      title: 'Withdrawal Requested',
      body: `Your withdrawal of Rs. ${amount.toLocaleString()} via ${method} is being processed.`,
      type: 'withdrawal',
      read: false,
      createdAt: serverTimestamp(),
    });
  };

  const uploadScreenshot = async (uri: string): Promise<string> => {
    if (!user) throw new Error('Not authenticated');
    const response = await fetch(uri);
    const blob = await response.blob();
    const fileRef = storageRef(storage, `screenshots/${user.uid}/${Date.now()}.jpg`);
    await uploadBytes(fileRef, blob);
    return await getDownloadURL(fileRef);
  };

  const markNotificationsRead = async () => {
    if (!user) return;
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(
      unread.map((n) => updateDoc(doc(db, 'notifications', n.id), { read: true }))
    );
  };

  return (
    <AuthContext.Provider value={{
      user, userData, deposits, withdrawals, notifications, paymentInfo,
      loading, login, register, logout, buyPackage, investAmount,
      submitDeposit, submitWithdrawal, uploadScreenshot, markNotificationsRead,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
