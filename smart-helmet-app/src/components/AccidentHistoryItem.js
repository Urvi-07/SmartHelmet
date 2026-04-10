import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function AccidentHistoryItem({ event }) {
  const date = new Date(event.timestamp);
  const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const statusConfig = {
    sent:      { color: COLORS.danger,  label: 'Alert Sent',     emoji: '🚨' },
    cancelled: { color: COLORS.success, label: 'Cancelled',       emoji: '✅' },
    unknown:   { color: COLORS.warning, label: 'Unknown',         emoji: '⚠️' },
  };
  const cfg = statusConfig[event.status] || statusConfig.unknown;

  return (
    <View style={[styles.card, { borderLeftColor: cfg.color }, SHADOWS.sm]}>
      <View style={[styles.iconWrap, { backgroundColor: cfg.color + '20' }]}>
        <Text style={styles.icon}>{cfg.emoji}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={[styles.status, { color: cfg.color }]}>{cfg.label}</Text>
          <Text style={styles.time}>{timeStr}</Text>
        </View>
        <Text style={styles.date}>{dateStr}</Text>
        {event.latitude !== 0 && (
          <Text style={styles.coords}>
            📍 {event.latitude?.toFixed(4)}, {event.longitude?.toFixed(4)}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: SIZES.radius,
    padding: SIZES.space4, borderWidth: 1, borderColor: COLORS.cardBorder,
    borderLeftWidth: 4, marginBottom: 10,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { fontSize: 22 },
  info: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  status: { fontSize: SIZES.md, fontWeight: '700' },
  time: { fontSize: SIZES.sm, color: COLORS.textMuted },
  date: { fontSize: SIZES.sm, color: COLORS.textSecondary, marginBottom: 2 },
  coords: { fontSize: SIZES.xs, color: COLORS.textMuted, fontFamily: 'monospace' },
});
