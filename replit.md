# Prime Returns

A full-featured investment mobile app built with Expo + Firebase. Users deposit money, invest, earn daily profits, buy packages for higher rates, and refer friends.

## Run & Operate

- `pnpm --filter @workspace/mobile run dev` — run the Expo dev server
- `pnpm run typecheck` — full typecheck across all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) + Expo Router
- Backend: Firebase (Auth + Firestore)
- UI: @expo/vector-icons, expo-linear-gradient
- Notifications: expo-notifications (local scheduled)

## Where things live

- `artifacts/mobile/` — Expo mobile app
- `artifacts/mobile/lib/firebase.ts` — Firebase config
- `artifacts/mobile/lib/types.ts` — TypeScript types + PACKAGES constant
- `artifacts/mobile/context/AuthContext.tsx` — All auth + investment logic
- `artifacts/mobile/app/(auth)/` — Login & Register screens
- `artifacts/mobile/app/(tabs)/` — Main app tabs (Home, Invest, Wallet, Referral, Profile)
- `artifacts/mobile/app/notifications.tsx` — Notification center
- `artifacts/mobile/constants/colors.ts` — Dark gold theme

## Firebase Firestore Collections

- `users/{uid}` — User profile, balance, invested amount, profit rate, referral data
- `deposits/{id}` — Deposit requests (pending/approved/rejected)
- `withdrawals/{id}` — Withdrawal requests (pending/approved/rejected)
- `paymentInfo/{type}` — Payment methods (jazzcash, easypaisa, bank) — admin managed
- `notifications/{id}` — In-app notifications per user

## Business Logic

- Base profit rate: 1% daily
- Packages: 2000→2%, 5000→5%, 10000→7%, 25000→10%, 50000→12%, 100000→15%
- Package investment: deducted from balance, added to invested pool, rate upgrades ALL investments
- First package: 50% cashback credited automatically
- Referral: 5% on friend's first investment, credited to referrer
- Daily profit: credited once per day when user opens app
- Min deposit/withdrawal/investment: Rs. 1,000

## Admin Workflow

1. User submits deposit → Firestore `deposits` collection (status: pending)
2. Admin changes status to `approved` in Firebase console
3. App auto-detects status change (real-time listener) and credits balance
4. Same flow for withdrawals (rejected = refund, approved = notification)

## User preferences

- Firebase as sole backend (no Express server needed for main app)
- All amounts in Pakistani Rupees (Rs.)
- Min deposit/withdrawal: Rs. 1,000

## Gotchas

- Always restart Expo workflow after installing new packages
- Package version: expo-clipboard@~8.0.8, expo-notifications@~0.32.17
- Firebase auth persistence uses AsyncStorage on native, browser local storage on web
