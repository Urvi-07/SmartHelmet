import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function BatteryIndicator({ battery }) {
  const pct = battery ?? 0;
  const color = pct > 50 ? COLORS.success : pct > 20 ? COLORS.warning : COLORS.danger;
  const gradColors = pct > 50 ? COLORS.gradientSuccess : [COLORS.warning, COLORS.warningLight];

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      <Text style={styles.label}>Battery</Text>
      <Text style={styles.pctText}>
        {battery !== null ? `${pct}%` : '--'}
      </Text>

      {/* Bar */}
      <View style={styles.barBg}>
        <LinearGradient
          colors={gradColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.barFill, { width: `${pct}%` }]}
        />
      </View>

      {/* Icon */}
      <Text style={styles.battIcon}>
        {battery === null ? '🔋' : pct > 50 ? '🔋' : pct > 20 ? '🪫' : '⚡'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, backgroundColor: COLORS.card,
    borderRadius: SIZES.radius, padding: SIZES.space4,
    borderWidth: 1, borderColor: COLORS.cardBorder, alignItems: 'center',
  },
  label: { fontSize: SIZES.xs, color: COLORS.textMuted, fontWeight: '600', marginBottom: 4 },
  pctText: { fontSize: SIZES.xl, color: COLORS.textPrimary, fontWeight: '800', marginBottom: 8 },
  barBg: {
    width: '100%', height: 6, borderRadius: 3,
    backgroundColor: COLORS.surfaceLight, overflow: 'hidden', marginBottom: 8,
  },
  barFill: { height: '100%', borderRadius: 3 },
  battIcon: { fontSize: 22 },
});
