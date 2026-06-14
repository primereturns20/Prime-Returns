import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration for prime-returns-2 project.
// Set these env vars in Replit's Secrets panel:
//   EXPO_PUBLIC_FIREBASE_API_KEY
//   EXPO_PUBLIC_FIREBASE_APP_ID
//   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: 'prime-returns-2.firebaseapp.com',
  projectId: 'prime-returns-2',
  storageBucket: 'prime-returns-2.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

function initAuth() {
  try {
    if (Platform.OS === 'web') {
      return getAuth(app);
    }
    // Firebase 12 removed getReactNativePersistence from TS types but it exists at runtime.
    // Using require() bypasses the type-check while keeping full AsyncStorage persistence.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getReactNativePersistence } = require('firebase/auth') as {
      // Firebase 12 removed this from TS exports; cast through any for the persistence value only
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      getReactNativePersistence: (storage: typeof AsyncStorage) => any;
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) } as any);
  } catch {
    return getAuth(app);
  }
}

export const auth = initAuth();
export const db = getFirestore(app);
export const storage = getStorage(app);
