import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import COLORS from '../constants/colors';
import { SIZES } from '../constants/theme';

export default function SignupScreen({ navigation }) {
  const { signup } = useAuth();
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password || !confirm) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await signup(name.trim(), email.trim(), password);
      // AppNavigator will auto-redirect on auth state change
    } catch (err) {
      Alert.alert('Signup Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[COLORS.background, '#0D1526']} style={styles.bg}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          {/* Back button */}
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join SmartHelmet Safety Network</Text>
          </View>

          <View style={styles.card}>
            <CustomInput label="Full Name" placeholder="John Doe" value={name} onChangeText={setName} icon="👤" />
            <CustomInput label="Email" placeholder="you@example.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" icon="📧" />
            <CustomInput label="Password" placeholder="Min. 6 characters" value={password} onChangeText={setPassword} secureTextEntry icon="🔒" />
            <CustomInput label="Confirm Password" placeholder="Repeat password" value={confirm} onChangeText={setConfirm} secureTextEntry icon="✅" />
            <CustomButton title="Create Account" onPress={handleSignup} loading={loading} style={{ marginTop: 8 }} />
          </View>

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { flexGrow: 1, paddingHorizontal: SIZES.space6, paddingTop: 60, paddingBottom: 40 },
  back: { marginBottom: 20 },
  backText: { color: COLORS.primary, fontSize: SIZES.md, fontWeight: '600' },
  header: { marginBottom: 28 },
  title: { fontSize: SIZES['3xl'], color: COLORS.textPrimary, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: SIZES.md, color: COLORS.textSecondary },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.space6,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  loginLink: { alignItems: 'center', marginTop: 24, padding: SIZES.space4 },
  loginText: { fontSize: SIZES.md, color: COLORS.textSecondary },
});
