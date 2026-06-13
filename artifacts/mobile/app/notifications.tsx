import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { NotificationItem } from '@/lib/types';

const ICON_MAP: Record<string, { name: string; color: string; bg: string }> = {
  deposit:    { name: 'bar-chart',        color: '#FFD700', bg: '#2A1F00' },
  withdrawal: { name: 'arrow-up-circle',  color: '#EF4444', bg: '#2A0A0A' },
  profit:     { name: 'trending-up',      color: '#22C55E', bg: '#0A2A14' },
  referral:   { name: 'people',           color: '#60A5FA', bg: '#0A1A2A' },
  package:    { name: 'flash',            color: '#FFD700', bg: '#2A1F00' },
  welcome:    { name: 'notifications',    color: '#60A5FA', bg: '#0A1A2A' },
  tip:        { name: 'bulb',             color: '#FFD700', bg: '#2A1F00' },
};

function timeAgo(ts: any): string {
  if (!ts) return '';
  const ms = ts.toMillis?.() ?? Date.now();
  const diff = Date.now() - ms;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d} days ago`;
  return `${Math.floor(d / 7)} weeks ago`;
}

function groupNotifications(items: NotificationItem[]): Array<{ title: string; data: NotificationItem[] }> {
  const now = Date.now();
  const oneWeek = 7 * 24 * 60 * 60 * 1000;
  const thisWeek: NotificationItem[] = [];
  const earlier: NotificationItem[] = [];

  items.forEach((n) => {
    const ms = n.createdAt?.toMillis?.() ?? 0;
    if (now - ms < oneWeek) thisWeek.push(n);
    else earlier.push(n);
  });

  const groups: Array<{ title: string; data: NotificationItem[] }> = [];
  if (thisWeek.length > 0) groups.push({ title: 'THIS WEEK', data: thisWeek });
  if (earlier.length > 0) groups.push({ title: 'EARLIER', data: earlier });
  return groups;
}

function NotifCard({ item }: { item: NotificationItem }) {
  const icon = ICON_MAP[item.type] ?? ICON_MAP.welcome;
  return (
    <View style={[styles.card, !item.read && styles.cardUnread]}>
      <View style={[styles.iconCircle, { backgroundColor: icon.bg }]}>
        <Ionicons name={icon.name as any} size={20} color={icon.color} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.cardTime}>{timeAgo(item.createdAt)}</Text>
        </View>
        <Text style={styles.cardBody2} numberOfLines={2}>{item.body}</Text>
      </View>
      {!item.read && <View style={styles.dot} />}
    </View>
  );
}

export default function NotificationsScreen() {
  const { notifications, markNotificationsRead } = useAuth();

  useEffect(() => {
    markNotificationsRead();
  }, []);

  const groups = groupNotifications(notifications);

  const flatData: Array<{ type: 'header'; title: string } | { type: 'item'; item: NotificationItem }> = [];
  groups.forEach((g) => {
    flatData.push({ type: 'header', title: g.title });
    g.data.forEach((item) => flatData.push({ type: 'item', item }));
  });

  if (notifications.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Ionicons name="notifications-off-outline" size={40} color="#94A3B8" />
        </View>
        <Text style={styles.emptyTitle}>No Notifications</Text>
        <Text style={styles.emptySub}>You're all caught up. Come back later.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={flatData}
      keyExtractor={(item, i) => item.type === 'header' ? item.title : item.item.id || String(i)}
      renderItem={({ item }) => {
        if (item.type === 'header') {
          return <Text style={styles.sectionHeader}>{item.title}</Text>;
        }
        return <NotifCard item={item.item} />;
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#0B1120' },
  listContent: { padding: 16, paddingBottom: 40 },
  sectionHeader: {
    fontSize: 11, fontWeight: '700', color: '#94A3B8',
    letterSpacing: 1.5, marginTop: 16, marginBottom: 8, marginLeft: 4,
  },
  card: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: '#131E35', borderRadius: 14, padding: 14, marginBottom: 10,
  },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: '#FFD700' },
  iconCircle: {
    width: 42, height: 42, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  cardTitle: { fontSize: 14, fontWeight: '600', color: '#FFFFFF', flex: 1, marginRight: 8 },
  cardTime: { fontSize: 11, color: '#94A3B8', flexShrink: 0 },
  cardBody2: { fontSize: 13, color: '#94A3B8', lineHeight: 18 },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#FFD700', marginTop: 6, flexShrink: 0,
  },
  empty: { flex: 1, backgroundColor: '#0B1120', alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 20,
    backgroundColor: '#131E35', alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#94A3B8', textAlign: 'center' },
});
