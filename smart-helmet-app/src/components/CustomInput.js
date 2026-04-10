import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import COLORS from '../constants/colors';
import { SIZES } from '../constants/theme';

export default function CustomInput({
  label,
  icon,
  secureTextEntry,
  style = {},
  ...props
}) {
  const [secure, setSecure] = useState(secureTextEntry);
  const [isFocused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputRow, isFocused && styles.focused]}>
        {icon && <Text style={styles.icon}>{icon}</Text>}
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={secure}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setSecure(s => !s)} style={styles.eyeBtn}>
            <Text style={styles.eye}>{secure ? '👁️' : '🙈'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: SIZES.space4 },
  label: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    borderWidth: 1.5,
    borderColor: COLORS.cardBorder,
    paddingHorizontal: SIZES.space4,
  },
  focused: { borderColor: COLORS.primary },
  icon: { fontSize: 18, marginRight: 10 },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: SIZES.md,
    paddingVertical: 14,
  },
  eyeBtn: { padding: 4 },
  eye: { fontSize: 18 },
});
