import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const FEATURES = [
  { icon: 'trending-up', text: 'Earn 1% daily on every investment' },
  { icon: 'flash', text: 'Boost up to 15% daily with packages' },
  { icon: 'people', text: '5% bonus on every referral' },
  { icon: 'gift', text: '50% cashback on your first package' },
];

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="trending-up" size={36} color="#0B1120" />
          </View>
          <Text style={styles.appName}>Prime Returns</Text>
          <Text style={styles.tagline}>INVEST · EARN · GROW</Text>
        </View>

        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Make your money{'\n'}work harder, daily.</Text>
          <Text style={styles.heroSub}>
            Join thousands earning daily profits in PKR through smart investments and exclusive packages.
          </Text>
        </View>

        <View style={styles.features}>
          {FEATURES.map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon as any} size={20} color="#FFD700" />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable onPress={() => router.push('/(auth)/register')} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}>
            <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.primaryBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Ionicons name="person-add" size={18} color="#0B1120" />
              <Text style={styles.primaryBtnText}>Create Account</Text>
            </LinearGradient>
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/login')} style={({ pressed }) => [styles.secondaryBtn, { opacity: pressed ? 0.7 : 1 }]}>
            <Text style={styles.secondaryBtnText}>I already have an account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 40 },
  logoSection: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#FFD700', alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  appName: { fontSize: 26, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5 },
  tagline: { fontSize: 11, color: '#94A3B8', letterSpacing: 3, marginTop: 4 },
  heroSection: { marginBottom: 32 },
  heroTitle: { fontSize: 30, fontWeight: '800', color: '#FFFFFF', lineHeight: 38, marginBottom: 12 },
  heroSub: { fontSize: 15, color: '#94A3B8', lineHeight: 22 },
  features: { gap: 12, marginBottom: 40 },
  featureRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#131E35', borderRadius: 12, padding: 14,
  },
  featureIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#1E2D45', alignItems: 'center', justifyContent: 'center',
  },
  featureText: { flex: 1, fontSize: 14, color: '#FFFFFF', fontWeight: '500' },
  actions: { gap: 12 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: 14, paddingVertical: 16,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#0B1120' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 14 },
  secondaryBtnText: { fontSize: 15, color: '#94A3B8' },
});
