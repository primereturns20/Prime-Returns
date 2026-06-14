import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const FEATURES = [
  { icon: 'trending-up-outline',  text: 'Earn 1% daily on every investment' },
  { icon: 'flash-outline',         text: 'Boost up to 15% daily with packages' },
  { icon: 'people-outline',        text: '5% bonus on every referral' },
  { icon: 'gift-outline',          text: '50% cashback on your first package' },
];

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={Platform.OS !== 'web'}
      >
        {/* Logo Row — left-aligned, like AppHeader */}
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Ionicons name="trending-up" size={22} color="#0B1120" />
          </View>
          <View>
            <Text style={styles.appName}>Prime Returns</Text>
            <Text style={styles.tagline}>INVEST · EARN · GROW</Text>
          </View>
        </View>

        {/* Hero */}
        <Text style={styles.welcomeLabel}>WELCOME TO PRIME RETURNS</Text>
        <Text style={styles.heroTitle}>Make your money{'\n'}work harder, daily.</Text>
        <Text style={styles.heroSub}>
          Join thousands earning daily profits in PKR through smart investments and exclusive packages.
        </Text>

        {/* Feature cards */}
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

        {/* Buttons */}
        <View style={styles.actions}>
          <Pressable
            onPress={() => router.push('/(auth)/register')}
            style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }]}
          >
            <LinearGradient
              colors={['#FFD700', '#FFA500']}
              style={styles.primaryBtn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="person-add" size={18} color="#0B1120" />
              <Text style={styles.primaryBtnText}>Create Account</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(auth)/login')}
            style={({ pressed }) => [styles.secondaryBtn, { opacity: pressed ? 0.7 : 1 }]}
          >
            <Text style={styles.secondaryBtnText}>I already have an account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1120' },
  content: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40 },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 40,
  },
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

  welcomeLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFD700',
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 40,
    marginBottom: 14,
  },
  heroSub: {
    fontSize: 15,
    color: '#94A3B8',
    lineHeight: 23,
    marginBottom: 36,
  },

  features: { gap: 10, marginBottom: 40 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#131E35',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E2D45',
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#1A2740',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { flex: 1, fontSize: 14, color: '#FFFFFF', fontWeight: '500' },

  actions: { gap: 12 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 17,
  },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#0B1120' },
  secondaryBtn: { alignItems: 'center', paddingVertical: 14 },
  secondaryBtnText: { fontSize: 15, color: '#94A3B8' },
});
