import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function CustomButton({
  title,
  onPress,
  loading = false,
  variant = 'primary', // 'primary' | 'outline' | 'danger'
  style = {},
  disabled = false,
}) {
  const isDisabled = disabled || loading;

  if (variant === 'outline') {
    return (
      <TouchableOpacity
        style={[styles.outline, style, isDisabled && styles.disabled]}
        onPress={onPress}
        activeOpacity={0.7}
        disabled={isDisabled}
      >
        {loading ? (
          <ActivityIndicator color={COLORS.primary} size="small" />
        ) : (
          <Text style={styles.outlineText}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'danger') {
    return (
      <TouchableOpacity
        style={[styles.danger, style, isDisabled && styles.disabled]}
        onPress={onPress}
        activeOpacity={0.7}
        disabled={isDisabled}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.dangerText}>{title}</Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.wrapper, style, isDisabled && styles.disabled]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={isDisabled}
    >
      <LinearGradient
        colors={isDisabled ? [COLORS.textMuted, COLORS.textMuted] : COLORS.gradientBlue}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.text}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: SIZES.radius,
    overflow: 'hidden',
    ...SHADOWS.blue,
  },
  gradient: {
    paddingVertical: 16,
    paddingHorizontal: SIZES.space6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontSize: SIZES.md,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  outline: {
    borderRadius: SIZES.radius,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 14,
    paddingHorizontal: SIZES.space6,
    alignItems: 'center',
  },
  outlineText: {
    color: COLORS.primary,
    fontSize: SIZES.md,
    fontWeight: '700',
  },
  danger: {
    borderRadius: SIZES.radius,
    backgroundColor: COLORS.danger,
    paddingVertical: 14,
    paddingHorizontal: SIZES.space6,
    alignItems: 'center',
    ...SHADOWS.red,
  },
  dangerText: {
    color: '#fff',
    fontSize: SIZES.md,
    fontWeight: '700',
  },
  disabled: { opacity: 0.5 },
});
