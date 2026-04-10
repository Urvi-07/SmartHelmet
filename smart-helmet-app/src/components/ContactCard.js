import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function ContactCard({ contact, onEdit, onDelete }) {
  const initial = contact.name?.charAt(0)?.toUpperCase() || '?';
  const colors  = ['#4FACFE', '#A855F7', '#00D68F', '#FFB347', '#FF3B3B'];
  const color   = colors[contact.name.charCodeAt(0) % colors.length];

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      <View style={[styles.avatar, { backgroundColor: color + '30', borderColor: color + '60' }]}>
        <Text style={[styles.avatarText, { color }]}>{initial}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{contact.name}</Text>
        <Text style={styles.phone}>{contact.phone}</Text>
        {contact.email ? <Text style={styles.email}>{contact.email}</Text> : null}
        {contact.relationship ? (
          <View style={styles.pill}>
            <Text style={styles.pillText}>{contact.relationship}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.editBtn} onPress={onEdit}>
          <Text style={styles.actionEmoji}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.actionEmoji}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: SIZES.radius,
    padding: SIZES.space4, borderWidth: 1, borderColor: COLORS.cardBorder, marginBottom: 10,
  },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, marginRight: 12,
  },
  avatarText: { fontSize: SIZES.lg, fontWeight: '800' },
  info: { flex: 1 },
  name: { fontSize: SIZES.md, color: COLORS.textPrimary, fontWeight: '700', marginBottom: 2 },
  phone: { fontSize: SIZES.sm, color: COLORS.textMuted, marginBottom: 4 },
  email: { fontSize: SIZES.xs, color: COLORS.textSecondary, marginBottom: 4 },
  pill: {
    backgroundColor: COLORS.primary + '20', borderRadius: SIZES.radiusFull,
    paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start',
  },
  pillText: { fontSize: SIZES.xs, color: COLORS.primary, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 4 },
  editBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.glassWhite },
  deleteBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.danger + '15' },
  actionEmoji: { fontSize: 16 },
});
