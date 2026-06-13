import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';

export function AppHeader() {
  const { notifications } = useAuth();
  const insets = useSafeAreaInsets();
  const unread = notifications.filter((n) => !n.read).length;
  const topPad = insets.top + (Platform.OS === 'web' ? 8 : 4);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.left}>
        <View style={styles.logoBox}>
          <Ionicons name="trending-up" size={22} color="#0B1120" />
        </View>
        <View>
          <Text style={styles.appName}>Prime Returns</Text>
          <Text style={styles.tagline}>INVEST · EARN · GROW</Text>
        </View>
      </View>
      <Pressable
        onPress={() => router.push('/notifications')}
        style={({ pressed }) => [styles.bellBtn, { opacity: pressed ? 0.7 : 1 }]}
      >
        <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
        {unread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unread > 9 ? '9+' : unread}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#0B1120',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFD700',
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  tagline: { fontSize: 9, color: '#94A3B8', letterSpacing: 1.5, marginTop: 1 },
  bellBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
});
