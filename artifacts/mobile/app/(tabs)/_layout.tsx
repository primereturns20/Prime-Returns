import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Tabs } from 'expo-router';
import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { SymbolView } from 'expo-symbols';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

type TabIcon = { name: string; sf: string; sfSelected: string };

const TABS: Array<{ route: string; label: string; icon: TabIcon }> = [
  { route: 'index',    label: 'Home',     icon: { name: 'home-outline',         sf: 'house',             sfSelected: 'house.fill' } },
  { route: 'invest',   label: 'Invest',   icon: { name: 'trending-up-outline',  sf: 'chart.line.uptrend.xyaxis', sfSelected: 'chart.line.uptrend.xyaxis' } },
  { route: 'wallet',   label: 'Wallet',   icon: { name: 'card-outline',         sf: 'creditcard',         sfSelected: 'creditcard.fill' } },
  { route: 'referral', label: 'Referral', icon: { name: 'people-outline',       sf: 'person.2',           sfSelected: 'person.2.fill' } },
  { route: 'profile',  label: 'Profile',  icon: { name: 'person-outline',       sf: 'person',             sfSelected: 'person.fill' } },
];

function NativeTabLayout() {
  return (
    <NativeTabs>
      {TABS.map((t) => (
        <NativeTabs.Trigger key={t.route} name={t.route}>
          <Icon sf={{ default: t.icon.sf, selected: t.icon.sfSelected }} />
          <Label>{t.label}</Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFD700',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isIOS ? 'transparent' : '#0B1120',
          borderTopColor: '#1E2D45',
          borderTopWidth: 1,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
          ) : isWeb ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0B1120' }]} />
          ) : null,
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.route}
          name={t.route}
          options={{
            title: t.label,
            tabBarIcon: ({ color, focused }) =>
              isIOS ? (
                <SymbolView name={focused ? t.icon.sfSelected : t.icon.sf} tintColor={color} size={24} />
              ) : (
                <Ionicons name={focused ? t.icon.name.replace('-outline', '') as any : t.icon.name as any} size={22} color={color} />
              ),
          }}
        />
      ))}
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
