export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  balance: number;
  investedAmount: number;
  profitRate: number;
  totalEarnings: number;
  packageCount: number;
  referralCode: string;
  referredBy: string | null;
  referralEarnings: number;
  referredCount: number;
  lastProfitDate: string | null;
  firstPackageBought: boolean;
  createdAt: any;
}

export interface Deposit {
  id: string;
  userId: string;
  amount: number;
  method: string;
  bankName?: string;
  screenshotUrl?: string;
  senderName?: string;
  txId?: string;
  status: 'pending' | 'approved' | 'rejected';
  processed?: boolean;
  createdAt: any;
}

export interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  method: string;
  accountNumber: string;
  fullName?: string;
  bankName?: string;
  status: 'pending' | 'approved' | 'rejected';
  processed?: boolean;
  createdAt: any;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'deposit' | 'withdrawal' | 'profit' | 'referral' | 'package' | 'welcome' | 'tip' | 'invest';
  read: boolean;
  createdAt: any;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  dailyRate: number;
  label: string;
}

export const PACKAGES: Package[] = [
  { id: 'starter', name: 'Starter', price: 2000, dailyRate: 0.02, label: '2%' },
  { id: 'basic', name: 'Basic', price: 5000, dailyRate: 0.05, label: '5%' },
  { id: 'silver', name: 'Silver', price: 10000, dailyRate: 0.07, label: '7%' },
  { id: 'gold', name: 'Gold', price: 25000, dailyRate: 0.10, label: '10%' },
  { id: 'platinum', name: 'Platinum', price: 50000, dailyRate: 0.12, label: '12%' },
  { id: 'diamond', name: 'Diamond', price: 100000, dailyRate: 0.15, label: '15%' },
];

export const MIN_AMOUNT = 1000;
