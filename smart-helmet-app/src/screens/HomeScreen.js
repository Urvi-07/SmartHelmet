import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { useHelmet } from '../context/HelmetContext';
import HelmetStatusCard from '../components/HelmetStatusCard';
import BatteryIndicator from '../components/BatteryIndicator';
import LocationCard from '../components/LocationCard';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';
import { getLastAccident } from '../services/firebaseService';

export default function HomeScreen({ navigation }) {
  const { userDoc, user } = useAuth();
  const { helmetStatus, battery, triggerTestAlert, connectHelmet, espStatus, espSyncError, espLastSyncAt, espIp } = useHelmet();
  const [lastAccident, setLastAccident] = useState(null);
  const [refreshing, setRefreshing]     = useState(false);

  const load = async () => {
    try {
      const last = await getLastAccident(user.uid);
      setLastAccident(last);
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleTestAlert = () => {
    Alert.alert(
      '🚨 Simulate Accident',
      'This will trigger an accident alert as if ESP32 sent the signal. Use this for demo.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Trigger', style: 'destructive', onPress: triggerTestAlert },
      ]
    );
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <LinearGradient colors={[COLORS.background, '#0A1020']} style={styles.bg}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.userName}>{userDoc?.name || 'User'} 👋</Text>
          </View>
          <TouchableOpacity style={styles.notifBtn}>
            <Text style={styles.notifEmoji}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Helmet Status Card */}
        <HelmetStatusCard
          status={helmetStatus}
          espStatus={espStatus}
          espSyncError={espSyncError}
          espLastSyncAt={espLastSyncAt}
          espIp={espIp}
          onConnectPress={connectHelmet}
        />

        {/* Battery + Quick Stats Row */}
        <View style={styles.statsRow}>
          <BatteryIndicator battery={battery} />
          <View style={[styles.statCard, styles.statAccident]}>
            <Text style={styles.statIcon}>🚨</Text>
            <Text style={styles.statLabel}>Last Alert</Text>
            <Text style={styles.statValue}>
              {lastAccident
                ? new Date(lastAccident.timestamp).toLocaleDateString()
                : 'None'}
            </Text>
          </View>
        </View>

        {/* Live Location Card */}
        <LocationCard />

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <ActionBtn icon="📞" label="Contacts" color={COLORS.primary} onPress={() => navigation.navigate('Contacts')} />
            <ActionBtn icon="📋" label="History" color={COLORS.accent} onPress={() => navigation.navigate('History')} />
            <ActionBtn icon="🔄" label="Connect" color={COLORS.success} onPress={connectHelmet} />
            <ActionBtn icon="🧪" label="Test Alert" color={COLORS.danger} onPress={handleTestAlert} />
          </View>
        </View>

        {/* Demo tip */}
        <View style={styles.tip}>
          <Text style={styles.tipText}>
            💡 Tip: Tap "Test Alert" to simulate an ESP32 accident signal
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function ActionBtn({ icon, label, color, onPress }) {
  return (
    <TouchableOpacity style={[styles.actionBtn, { borderColor: color + '40' }]} onPress={onPress} activeOpacity={0.7}>
      <LinearGradient colors={[color + '20', color + '05']} style={styles.actionGrad}>
        <Text style={styles.actionIcon}>{icon}</Text>
        <Text style={[styles.actionLabel, { color }]}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  container: { paddingHorizontal: SIZES.space5, paddingTop: 56, paddingBottom: 32 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.space6,
  },
  greeting: { fontSize: SIZES.sm, color: COLORS.textMuted, fontWeight: '500', marginBottom: 2 },
  userName: { fontSize: SIZES['2xl'], color: COLORS.textPrimary, fontWeight: '800' },
  notifBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.glassWhite,
    borderWidth: 1, borderColor: COLORS.glassBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  notifEmoji: { fontSize: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: SIZES.space4 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    padding: SIZES.space4,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    alignItems: 'center',
    ...SHADOWS.sm,
  },
  statAccident: { borderColor: COLORS.warning + '40' },
  statIcon: { fontSize: 24, marginBottom: 4 },
  statLabel: { fontSize: SIZES.xs, color: COLORS.textMuted, fontWeight: '600', marginBottom: 2 },
  statValue: { fontSize: SIZES.sm, color: COLORS.textPrimary, fontWeight: '700' },
  section: { marginTop: SIZES.space6 },
  sectionTitle: { fontSize: SIZES.lg, color: COLORS.textPrimary, fontWeight: '700', marginBottom: SIZES.space4 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionBtn: {
    width: '47%',
    borderRadius: SIZES.radius,
    borderWidth: 1,
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  actionGrad: { padding: SIZES.space5, alignItems: 'center', gap: 8 },
  actionIcon: { fontSize: 28 },
  actionLabel: { fontSize: SIZES.sm, fontWeight: '700' },
  tip: {
    marginTop: SIZES.space6,
    padding: SIZES.space4,
    backgroundColor: COLORS.glassWhite,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  tipText: { color: COLORS.textMuted, fontSize: SIZES.sm, textAlign: 'center' },
});
