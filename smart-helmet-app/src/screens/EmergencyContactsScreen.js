import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import {
  getContacts, addContact, updateContact, deleteContact,
} from '../services/firebaseService';
import ContactCard from '../components/ContactCard';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

const EMPTY_CONTACT = { name: '', phone: '', email: '', relationship: '' };

export default function EmergencyContactsScreen() {
  const { user } = useAuth();
  const [contacts, setContacts]   = useState([]);
  const [loading, setLoading]     = useState(false);
  const [modalVisible, setModal]  = useState(false);
  const [editing, setEditing]     = useState(null); // null = add mode, contact obj = edit mode
  const [form, setForm]           = useState(EMPTY_CONTACT);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getContacts(user.uid);
      setContacts(list);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_CONTACT); setModal(true); };
  const openEdit = (contact) => {
    setEditing(contact);
    setForm({
      name: contact.name || '',
      phone: contact.phone || '',
      email: contact.email || '',
      relationship: contact.relationship || '',
    });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      Alert.alert('Missing Fields', 'Name, phone number, and email are required.');
      return;
    }
    try {
      if (editing) {
        await updateContact(user.uid, editing.id, {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          relationship: form.relationship.trim(),
        });
      } else {
        await addContact(user.uid, {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          relationship: form.relationship.trim(),
        });
      }
      setModal(false);
      await load();
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  };

  const handleDelete = (contact) => {
    Alert.alert(
      'Remove Contact',
      `Remove ${contact.name} from emergency contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove', style: 'destructive',
          onPress: async () => {
            await deleteContact(user.uid, contact.id);
            await load();
          },
        },
      ]
    );
  };

  return (
    <LinearGradient colors={[COLORS.background, '#0A1020']} style={styles.bg}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Emergency Contacts</Text>
          <Text style={styles.subtitle}>{contacts.length} contact{contacts.length !== 1 ? 's' : ''} saved</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <LinearGradient colors={COLORS.gradientBlue} style={styles.addGrad}>
            <Text style={styles.addBtnText}>+ Add</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Info card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoText}>📨 These contacts will receive alert email and SMS when an accident is detected</Text>
      </View>

      {/* Contacts list */}
      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📱</Text>
            <Text style={styles.emptyTitle}>No Contacts Yet</Text>
            <Text style={styles.emptySubtitle}>Add emergency contacts who will be notified during accidents</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openAdd}>
              <Text style={styles.emptyBtnText}>+ Add First Contact</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <ContactCard contact={item} onEdit={() => openEdit(item)} onDelete={() => handleDelete(item)} />
        )}
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editing ? 'Edit Contact' : 'Add Emergency Contact'}</Text>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>👤 Full Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Contact full name"
                placeholderTextColor={COLORS.textMuted}
                value={form.name}
                onChangeText={v => setForm(f => ({ ...f, name: v }))}
              />
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>📞 Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="+91 9876543210"
                placeholderTextColor={COLORS.textMuted}
                value={form.phone}
                onChangeText={v => setForm(f => ({ ...f, phone: v }))}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>📧 Email *</Text>
              <TextInput
                style={styles.input}
                placeholder="contact@example.com"
                placeholderTextColor={COLORS.textMuted}
                value={form.email}
                onChangeText={v => setForm(f => ({ ...f, email: v }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>🏷️ Relationship</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Parent, Spouse, Friend"
                placeholderTextColor={COLORS.textMuted}
                value={form.relationship}
                onChangeText={v => setForm(f => ({ ...f, relationship: v }))}
              />
            </View>

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setModal(false)}>
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <LinearGradient colors={COLORS.gradientBlue} style={styles.saveGrad}>
                  <Text style={styles.saveBtnText}>{editing ? 'Update' : 'Save Contact'}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SIZES.space5, paddingTop: 56, paddingBottom: SIZES.space4,
  },
  title: { fontSize: SIZES['2xl'], color: COLORS.textPrimary, fontWeight: '800' },
  subtitle: { fontSize: SIZES.sm, color: COLORS.textMuted, marginTop: 2 },
  addBtn: { borderRadius: SIZES.radius, overflow: 'hidden', ...SHADOWS.blue },
  addGrad: { paddingHorizontal: SIZES.space5, paddingVertical: SIZES.space3 },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: SIZES.md },
  infoCard: {
    marginHorizontal: SIZES.space5, marginBottom: SIZES.space4,
    backgroundColor: COLORS.primary + '15', borderRadius: SIZES.radius,
    padding: SIZES.space4, borderWidth: 1, borderColor: COLORS.primary + '30',
  },
  infoText: { color: COLORS.primary, fontSize: SIZES.sm, fontWeight: '500' },
  list: { paddingHorizontal: SIZES.space5, paddingBottom: 32 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: SIZES.xl, color: COLORS.textPrimary, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: SIZES.md, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 20, marginBottom: 24 },
  emptyBtn: { backgroundColor: COLORS.primary, borderRadius: SIZES.radius, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: SIZES.md },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: COLORS.surface, borderTopLeftRadius: SIZES.radiusLg,
    borderTopRightRadius: SIZES.radiusLg, padding: SIZES.space6,
    borderWidth: 1, borderColor: COLORS.cardBorder,
  },
  modalTitle: { fontSize: SIZES['2xl'], color: COLORS.textPrimary, fontWeight: '800', marginBottom: SIZES.space5 },
  fieldWrap: { marginBottom: SIZES.space4 },
  fieldLabel: { color: COLORS.textSecondary, fontSize: SIZES.sm, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: COLORS.card, borderRadius: SIZES.radius,
    borderWidth: 1, borderColor: COLORS.cardBorder,
    color: COLORS.textPrimary, fontSize: SIZES.md,
    paddingHorizontal: SIZES.space4, paddingVertical: 14,
  },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: SIZES.space4 },
  cancelModalBtn: {
    flex: 1, paddingVertical: 16, borderRadius: SIZES.radius,
    backgroundColor: COLORS.glassWhite, borderWidth: 1, borderColor: COLORS.glassBorder,
    alignItems: 'center',
  },
  cancelModalText: { color: COLORS.textSecondary, fontWeight: '600', fontSize: SIZES.md },
  saveBtn: { flex: 1.5, borderRadius: SIZES.radius, overflow: 'hidden' },
  saveGrad: { paddingVertical: 16, alignItems: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: SIZES.md },
});
