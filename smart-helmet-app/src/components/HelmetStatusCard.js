import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function HelmetStatusCard({
  status,
  espStatus,
  espSyncError,
  espLastSyncAt,
  espIp,
  onConnectPress,
}) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'IDLE') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [status]);

  const statusConfig = {
    IDLE:              { color: COLORS.success, label: 'Connected',    emoji: '✅', bg: COLORS.successBg },
    ACCIDENT_DETECTED: { color: COLORS.danger,  label: 'ALERT!',       emoji: '🚨', bg: COLORS.dangerBg },
    DISCONNECTED:      { color: COLORS.textMuted,label: 'Disconnected', emoji: '📵', bg: COLORS.surfaceLight },
  };
  const cfg = statusConfig[status] || statusConfig.DISCONNECTED;
  const espConnected = espStatus === 'connected';
  const espStatusText = espConnected ? 'Connected' : 'Offline';
  const espStatusColor = espConnected ? COLORS.success : COLORS.danger;
  const espHint = espConnected
    ? espLastSyncAt
      ? `Last update ${new Date(espLastSyncAt).toLocaleTimeString()}`
      : 'Location updates are flowing'
    : espSyncError || `Waiting for ${espIp || 'ESP8266'} to respond`;

  return (
    <View style={[styles.card, { borderColor: cfg.color + '40' }, SHADOWS.md]}>
      <LinearGradient colors={[cfg.bg, COLORS.card]} style={styles.gradient}>
        <View style={styles.row}>
          <View>
            <Text style={styles.cardLabel}>Helmet Status</Text>
            <View style={styles.statusRow}>
              <View style={[styles.dot, { backgroundColor: cfg.color }]} />
              <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          </View>
          <Animated.View style={[styles.iconWrap, { transform: [{ scale: pulseAnim }], backgroundColor: cfg.color + '20' }]}>
            <Text style={styles.icon}>{cfg.emoji}</Text>
          </Animated.View>
        </View>

        {status === 'DISCONNECTED' && (
          <TouchableOpacity style={styles.connectBtn} onPress={onConnectPress}>
            <Text style={styles.connectText}>Tap to connect demo helmet</Text>
          </TouchableOpacity>
        )}

        {status === 'IDLE' && (
          <Text style={styles.hint}>ESP8266 helmet is online and monitoring</Text>
        )}

        <View style={styles.espBox}>
          <View style={styles.espRow}>
            <Text style={styles.espLabel}>ESP8266 link</Text>
            <Text style={[styles.espStatus, { color: espStatusColor }]}>{espStatusText}</Text>
          </View>
          <Text style={styles.espHint}>{espHint}</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SIZES.radiusMd, borderWidth: 1,
    marginBottom: SIZES.space4, overflow: 'hidden',
  },
  gradient: { padding: SIZES.space5 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontSize: SIZES.xs, color: COLORS.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: SIZES.xl, fontWeight: '800' },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 28 },
  connectBtn: {
    marginTop: SIZES.space4, backgroundColor: COLORS.primary + '20',
    borderRadius: SIZES.radius, padding: SIZES.space3, alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.primary + '40',
  },
  connectText: { color: COLORS.primary, fontWeight: '600', fontSize: SIZES.sm },
  hint: { marginTop: SIZES.space3, fontSize: SIZES.xs, color: COLORS.textMuted },
  espBox: {
    marginTop: SIZES.space4,
    paddingTop: SIZES.space3,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
  },
  espRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  espLabel: {
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  espStatus: {
    fontSize: SIZES.sm,
    fontWeight: '800',
  },
  espHint: {
    marginTop: 4,
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
  },
});
