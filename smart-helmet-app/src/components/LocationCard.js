import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getCurrentLocation } from '../services/locationService';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

export default function LocationCard() {
  const [loc, setLoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchLocation = async () => {
    setLoading(true);
    setError(null);
    try {
      const l = await getCurrentLocation();
      setLoc(l);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLocation(); }, []);

  return (
    <View style={[styles.card, SHADOWS.sm]}>
      <LinearGradient colors={[COLORS.primary + '15', COLORS.card]} style={styles.gradient}>
        <View style={styles.row}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>📍</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Live Location</Text>
            {loading && <Text style={styles.value}>Getting location...</Text>}
            {error  && <Text style={[styles.value, { color: COLORS.danger }]}>Permission denied</Text>}
            {loc && !loading && (
              <>
                <Text style={styles.value}>
                  {loc.coords.latitude.toFixed(5)}°N, {loc.coords.longitude.toFixed(5)}°E
                </Text>
                <Text style={styles.accuracy}>Accuracy: ±{Math.round(loc.coords.accuracy)}m</Text>
              </>
            )}
          </View>
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchLocation}>
            <Text style={styles.refreshText}>{loading ? '⏳' : '🔄'}</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SIZES.radiusMd, borderWidth: 1,
    borderColor: COLORS.primary + '30', overflow: 'hidden', marginBottom: SIZES.space4,
  },
  gradient: { padding: SIZES.space4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary + '20', alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  label: { fontSize: SIZES.xs, color: COLORS.primary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  value: { fontSize: SIZES.md, color: COLORS.textPrimary, fontWeight: '600', fontFamily: 'monospace' },
  accuracy: { fontSize: SIZES.xs, color: COLORS.textMuted, marginTop: 2 },
  refreshBtn: { padding: 8 },
  refreshText: { fontSize: 20 },
});
