import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [referral, setReferral] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password || !confirm) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await register(email.trim(), password, name.trim(), referral.trim() || undefined);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={styles.back}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.sub}>Start earning daily profits today</Text>
          </View>

          <View style={styles.form}>
            {[
              { label: 'Full Name', value: name, setter: setName, placeholder: 'Your full name', icon: 'person-outline', keyboard: 'default' as const },
              { label: 'Email', value: email, setter: setEmail, placeholder: 'your@email.com', icon: 'mail-outline', keyboard: 'email-address' as const },
            ].map((field) => (
              <View key={field.label} style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                <View style={styles.inputRow}>
                  <Ionicons name={field.icon as any} size={18} color="#94A3B8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder={field.placeholder}
                    placeholderTextColor="#94A3B8"
                    keyboardType={field.keyboard}
                    autoCapitalize={field.keyboard === 'email-address' ? 'none' : 'words'}
                    value={field.value}
                    onChangeText={field.setter}
                  />
                </View>
              </View>
            ))}

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Min. 6 characters"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPass}
                  value={password}
                  onChangeText={setPassword}
                />
                <Pressable onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                  <Ionicons name={showPass ? 'eye-off-outline' : 'eye-outline'} size={18} color="#94A3B8" />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Repeat password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  value={confirm}
                  onChangeText={setConfirm}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Referral Code (Optional)</Text>
              <View style={styles.inputRow}>
                <Ionicons name="people-outline" size={18} color="#94A3B8" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter referral code"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="characters"
                  value={referral}
                  onChangeText={setReferral}
                />
              </View>
            </View>

            <Pressable
              onPress={handleRegister}
              disabled={loading}
              style={({ pressed }) => [{ opacity: pressed || loading ? 0.85 : 1 }]}
            >
              <LinearGradient colors={['#FFD700', '#FFA500']} style={styles.btn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading
                  ? <ActivityIndicator color="#0B1120" />
                  : <>
                      <Ionicons name="person-add" size={18} color="#0B1120" />
                      <Text style={styles.btnText}>Create Account</Text>
                    </>
                }
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Pressable onPress={() => router.replace('/(auth)/login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1120' },
  content: { padding: 24, paddingTop: 16, paddingBottom: 40 },
  back: { marginBottom: 24, width: 40, height: 40, justifyContent: 'center' },
  header: { marginBottom: 28 },
  title: { fontSize: 26, fontWeight: '700', color: '#FFFFFF', marginBottom: 6 },
  sub: { fontSize: 14, color: '#94A3B8' },
  form: { gap: 14, marginBottom: 28 },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#94A3B8', letterSpacing: 0.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#1A2740', borderRadius: 12,
    borderWidth: 1, borderColor: '#1E2D45', paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, color: '#FFFFFF', fontSize: 15, paddingVertical: 14 },
  eyeBtn: { padding: 4 },
  btn: { borderRadius: 14, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontSize: 16, fontWeight: '700', color: '#0B1120' },
  footer: { flexDirection: 'row', justifyContent: 'center' },
  footerText: { fontSize: 14, color: '#94A3B8' },
  footerLink: { fontSize: 14, fontWeight: '700', color: '#FFD700' },
});
