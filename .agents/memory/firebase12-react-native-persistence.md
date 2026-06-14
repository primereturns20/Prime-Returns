---
name: Firebase 12 React Native persistence
description: getReactNativePersistence removed from TypeScript types in firebase@12; workaround for initializeAuth on React Native.
---

## Rule
`getReactNativePersistence` was removed from the TypeScript exports of `firebase/auth` in firebase@12 but still exists at runtime.

## Fix
Remove the named import from `firebase/auth`. Inside `initAuth()`, use dynamic `require('firebase/auth')` cast to `{ getReactNativePersistence: (s: typeof AsyncStorage) => any }`, then pass the result to `initializeAuth(app, { ... } as any)`. Wrap in try/catch that falls back to `getAuth(app)`.

**Why:** Firebase 12 broke the TS type exports for this symbol. Named import fails tsc --noEmit with TS2305.

**How to apply:** Any time firebase is upgraded past v11 in a React Native/Expo project that uses AsyncStorage persistence.
