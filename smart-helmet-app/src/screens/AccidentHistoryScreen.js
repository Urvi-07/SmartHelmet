import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { getAccidentHistory } from '../services/firebaseService';
import AccidentHistoryItem from '../components/AccidentHistoryItem';
import COLORS from '../constants/colors';
import { SIZES } from '../constants/theme';

export default function AccidentHistoryScreen() {
  const { user } = useAuth();
  const [history, setHistory]     = useState([]);
  const [loading, setLoading]     = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await getAccidentHistory(user.uid);
      setHistory(list);
    } catch (e) {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <LinearGradient colors={[COLORS.background, '#0A1020']} style={styles.bg}>
      <View style={styles.header}>
        <Text style={styles.title}>Accident History</Text>
        <Text style={styles.subtitle}>{history.length} event{history.length !== 1 ? 's' : ''} recorded</Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={load}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🛡️</Text>
            <Text style={styles.emptyTitle}>No Accidents Recorded</Text>
            <Text style={styles.emptySubtitle}>Stay safe! Your accident history will appear here.</Text>
          </View>
        }
        renderItem={({ item }) => <AccidentHistoryItem event={item} />}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    paddingHorizontal: SIZES.space5, paddingTop: 56, paddingBottom: SIZES.space4,
  },
  title: { fontSize: SIZES['2xl'], color: COLORS.textPrimary, fontWeight: '800' },
  subtitle: { fontSize: SIZES.sm, color: COLORS.textMuted, marginTop: 2 },
  list: { paddingHorizontal: SIZES.space5, paddingBottom: 32 },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: SIZES.xl, color: COLORS.textPrimary, fontWeight: '700', marginBottom: 8 },
  emptySubtitle: { fontSize: SIZES.md, color: COLORS.textMuted, textAlign: 'center', paddingHorizontal: 24 },
});
