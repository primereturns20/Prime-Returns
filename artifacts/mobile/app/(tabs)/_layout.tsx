import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

type TabIcon = { name: string; active: string };

const TABS: Array<{ route: string; label: string; icon: TabIcon }> = [
  { route: 'index',    label: 'Home',     icon: { name: 'home-outline',    active: 'home' } },
  { route: 'packages', label: 'Packages', icon: { name: 'gift-outline',    active: 'gift' } },
  { route: 'earn',     label: 'Earn',     icon: { name: 'flash-outline',   active: 'flash' } },
  { route: 'wallet',   label: 'Wallet',   icon: { name: 'card-outline',    active: 'card' } },
  { route: 'profile',  label: 'Profile',  icon: { name: 'person-outline',  active: 'person' } },
];

export default function TabLayout() {
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isIOS ? 'transparent' : '#0B1120',
          borderTopColor: '#1E2D45',
          borderTopWidth: 1,
          elevation: 0,
          ...(isWeb ? { height: 60 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0B1120' }]} />
          ),
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.route}
          name={t.route}
          options={{
            title: t.label,
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={(focused ? t.icon.active : t.icon.name) as any}
                size={22}
                color={color}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
