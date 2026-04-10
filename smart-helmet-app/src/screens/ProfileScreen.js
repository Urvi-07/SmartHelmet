import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function ProfileScreen() {
  const { user, userDoc, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const initial = userDoc?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || '?';

  return (
    <LinearGradient colors={[COLORS.background, '#0A1020']} style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Profile</Text>

        {/* Avatar card */}
        <View style={styles.avatarCard}>
          <LinearGradient colors={COLORS.gradientBlue} style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </LinearGradient>
          <Text style={styles.name}>{userDoc?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>⛑️ Helmet Owner</Text>
          </View>
        </View>

        {/* Info rows */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Info</Text>
          <InfoRow icon="📧" label="Email" value={user?.email} />
          <InfoRow icon="🆔" label="User ID" value={user?.uid?.slice(0, 12) + '...'} />
          <InfoRow icon="📅" label="Joined" value={userDoc?.createdAt ? new Date(userDoc.createdAt).toLocaleDateString() : 'N/A'} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Info</Text>
          <InfoRow icon="📱" label="App Version" value="1.0.0" />
          <InfoRow icon="🔥" label="Backend" value="Firebase + ESP32" />
          <InfoRow icon="🌐" label="Tech Stack" value="React Native + Expo" />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { paddingHorizontal: SIZES.space5, paddingTop: 56, paddingBottom: 40 },
  pageTitle: { fontSize: SIZES['2xl'], color: COLORS.textPrimary, fontWeight: '800', marginBottom: SIZES.space6 },
  avatarCard: {
    backgroundColor: COLORS.card, borderRadius: SIZES.radiusMd,
    padding: SIZES.space6, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.cardBorder,
    marginBottom: SIZES.space6, ...SHADOWS.md,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: SIZES['3xl'], color: '#fff', fontWeight: '800' },
  name: { fontSize: SIZES.xl, color: COLORS.textPrimary, fontWeight: '700', marginBottom: 4 },
  email: { fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 12 },
  badge: {
    backgroundColor: COLORS.primary + '20', borderRadius: SIZES.radiusFull,
    paddingHorizontal: 16, paddingVertical: 6, borderWidth: 1, borderColor: COLORS.primary + '40',
  },
  badgeText: { color: COLORS.primary, fontSize: SIZES.sm, fontWeight: '600' },
  section: { marginBottom: SIZES.space6 },
  sectionTitle: { fontSize: SIZES.md, color: COLORS.textMuted, fontWeight: '700', marginBottom: SIZES.space3, textTransform: 'uppercase', letterSpacing: 1 },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.card, borderRadius: SIZES.radius, padding: SIZES.space4,
    borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 8,
  },
  infoIcon: { fontSize: 20 },
  infoLabel: { fontSize: SIZES.xs, color: COLORS.textMuted, fontWeight: '600', marginBottom: 2 },
  infoValue: { fontSize: SIZES.md, color: COLORS.textPrimary, fontWeight: '600' },
  logoutBtn: {
    backgroundColor: COLORS.danger + '15', borderRadius: SIZES.radiusMd,
    padding: SIZES.space5, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.danger + '50',
  },
  logoutText: { color: COLORS.danger, fontSize: SIZES.md, fontWeight: '700' },
});
