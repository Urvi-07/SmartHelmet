import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Vibration, Dimensions, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useHelmet } from '../context/HelmetContext';
import { sendEmergencySMS } from '../services/smsService';
import { saveAccidentToHistory } from '../services/firebaseService';
import { getCurrentLocation } from '../services/locationService';
import COLORS from '../constants/colors';
import { SIZES, SHADOWS } from '../constants/theme';

const { width, height } = Dimensions.get('window');
const COUNTDOWN_SECONDS = 15;

export default function AccidentAlertScreen() {
  const navigation = useNavigation();
  const { user, userDoc } = useAuth();
  const { resetHelmetSignal } = useHelmet();

  const [count, setCount]         = useState(COUNTDOWN_SECONDS);
  const [cancelled, setCancelled] = useState(false);
  const [sent, setSent]           = useState(false);
  const [location, setLocation]   = useState(null);
  const [statusText, setStatusText] = useState('Getting your location...');

  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const flashAnim  = useRef(new Animated.Value(0)).current;
  const timerRef   = useRef(null);
  const cancelRef  = useRef(false);

  // Pulse animation loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
    // Flash background
    Animated.loop(
      Animated.sequence([
        Animated.timing(flashAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(flashAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ])
    ).start();
    // Vibrate
    Vibration.vibrate([500, 300, 500, 300, 500], true);
    return () => Vibration.cancel();
  }, []);

  // Fetch location immediately
  useEffect(() => {
    (async () => {
      try {
        setStatusText('Getting your location...');
        const loc = await getCurrentLocation();
        setLocation(loc);
        setStatusText('Location acquired ✅');
      } catch (e) {
        setStatusText('Location unavailable ❌');
      }
    })();
  }, []);

  // Countdown timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCount(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          if (!cancelRef.current) sendAlertNow();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const sendAlertNow = useCallback(async () => {
    if (cancelRef.current || sent) return;
    setSent(true);
    setStatusText('Sending emergency SMS...');
    Vibration.cancel();

    try {
      const lat = location?.coords?.latitude ?? 0;
      const lng = location?.coords?.longitude ?? 0;
      await sendEmergencySMS(user.uid, lat, lng);
      await saveAccidentToHistory(user.uid, lat, lng);
      await resetHelmetSignal();
      setStatusText('Emergency SMS sent ✅');
    } catch (e) {
      setStatusText('SMS failed: ' + e.message);
    }

    setTimeout(() => navigation.goBack(), 3000);
  }, [location, sent, user, resetHelmetSignal]);

  const handleCancel = () => {
    cancelRef.current = true;
    setCancelled(true);
    clearInterval(timerRef.current);
    Vibration.cancel();
    resetHelmetSignal();
    setStatusText('Alert cancelled.');
    setTimeout(() => navigation.goBack(), 1500);
  };

  // Progress ring calculation
  const progress = count / COUNTDOWN_SECONDS;
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={styles.container}>
      {/* Flashing red background overlay */}
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: COLORS.danger,
            opacity: flashAnim.interpolate({ inputRange: [0, 1], outputRange: [0.05, 0.18] }),
          },
        ]}
      />

      <LinearGradient
        colors={[COLORS.dangerBg, '#1A0505', COLORS.background]}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>🚨 EMERGENCY ALERT</Text>
          </View>
        </View>

        {/* Big alert icon */}
        <Animated.View style={[styles.alertIconWrap, { transform: [{ scale: pulseAnim }] }]}>
          <LinearGradient
            colors={[COLORS.dangerDark, COLORS.danger]}
            style={styles.alertIconGrad}
          >
            <Text style={styles.alertIcon}>⚠️</Text>
          </LinearGradient>
          {/* Outer glow ring */}
          <View style={styles.glowRing} />
        </Animated.View>

        {/* Title */}
        <Text style={styles.alertTitle}>ACCIDENT DETECTED</Text>
        <Text style={styles.alertSubtitle}>SmartHelmet detected a fall or collision</Text>

        {/* Countdown */}
        <View style={styles.countdownSection}>
          <Text style={styles.countLabel}>Sending alert in</Text>
          <View style={styles.countCircle}>
            <Text style={[styles.countNumber, count <= 5 && styles.countUrgent]}>{count}</Text>
            <Text style={styles.countUnit}>seconds</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, {
              width: `${progress * 100}%`,
              backgroundColor: count <= 5 ? COLORS.dangerLight : COLORS.warning,
            }]} />
          </View>
        </View>

        {/* Status */}
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>

        {/* Location info */}
        {location && (
          <View style={styles.locationCard}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText}>
              {location.coords.latitude.toFixed(5)}, {location.coords.longitude.toFixed(5)}
            </Text>
          </View>
        )}

        {/* Action buttons */}
        {!cancelled && !sent && (
          <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} activeOpacity={0.8}>
            <View style={styles.cancelInner}>
              <Text style={styles.cancelIcon}>✋</Text>
              <Text style={styles.cancelText}>I'M OKAY — CANCEL ALERT</Text>
            </View>
          </TouchableOpacity>
        )}

        {(cancelled || sent) && (
          <View style={[styles.statusFinal, { borderColor: cancelled ? COLORS.success : COLORS.danger }]}>
            <Text style={[styles.statusFinalText, { color: cancelled ? COLORS.success : COLORS.danger }]}>
              {cancelled ? '✅ Alert Cancelled' : '📨 Emergency SMS Sent'}
            </Text>
          </View>
        )}

        {!cancelled && !sent && (
          <TouchableOpacity style={styles.sendNowBtn} onPress={sendAlertNow} activeOpacity={0.8}>
            <Text style={styles.sendNowText}>📨 Send Now</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dangerBg },
  gradient: { flex: 1, alignItems: 'center', paddingTop: 60, paddingHorizontal: SIZES.space6, paddingBottom: 40 },
  topRow: { marginBottom: SIZES.space6 },
  badge: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: SIZES.space5,
    paddingVertical: SIZES.space2,
    borderRadius: SIZES.radiusFull,
  },
  badgeText: { color: '#fff', fontWeight: '800', fontSize: SIZES.sm, letterSpacing: 1 },
  alertIconWrap: { marginBottom: SIZES.space6, position: 'relative' },
  alertIconGrad: {
    width: 130, height: 130, borderRadius: 65,
    alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.red,
  },
  alertIcon: { fontSize: 64 },
  glowRing: {
    position: 'absolute', top: -12, left: -12,
    width: 154, height: 154, borderRadius: 77,
    borderWidth: 2, borderColor: COLORS.danger + '60',
  },
  alertTitle: {
    fontSize: SIZES['3xl'], color: COLORS.danger, fontWeight: '900',
    letterSpacing: 2, textAlign: 'center', marginBottom: 8,
  },
  alertSubtitle: { fontSize: SIZES.md, color: COLORS.textSecondary, textAlign: 'center', marginBottom: SIZES.space6 },
  countdownSection: { alignItems: 'center', marginBottom: SIZES.space5, width: '100%' },
  countLabel: { fontSize: SIZES.md, color: COLORS.textMuted, marginBottom: 12, fontWeight: '600' },
  countCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: COLORS.card,
    borderWidth: 3, borderColor: COLORS.danger + '80',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    ...SHADOWS.red,
  },
  countNumber: { fontSize: SIZES['4xl'], color: COLORS.danger, fontWeight: '900' },
  countUrgent: { color: COLORS.dangerLight },
  countUnit: { fontSize: SIZES.sm, color: COLORS.textMuted, fontWeight: '600' },
  progressBar: {
    width: '100%', height: 6, borderRadius: 3,
    backgroundColor: COLORS.surfaceLight, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 3, transition: 'width 1s linear' },
  statusRow: { marginBottom: SIZES.space4 },
  statusText: { color: COLORS.textSecondary, fontSize: SIZES.sm, textAlign: 'center' },
  locationCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.glassWhite,
    borderRadius: SIZES.radius, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: COLORS.glassBorder,
    marginBottom: SIZES.space6,
  },
  locationIcon: { fontSize: 16 },
  locationText: { color: COLORS.textSecondary, fontSize: SIZES.sm, fontFamily: 'monospace' },
  cancelBtn: {
    width: '100%', backgroundColor: COLORS.success + '20',
    borderRadius: SIZES.radiusMd, borderWidth: 2, borderColor: COLORS.success,
    marginBottom: 12, overflow: 'hidden',
  },
  cancelInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: SIZES.space4, gap: 10 },
  cancelIcon: { fontSize: 24 },
  cancelText: { fontSize: SIZES.md, color: COLORS.success, fontWeight: '800', letterSpacing: 0.5 },
  sendNowBtn: {
    paddingVertical: SIZES.space3, paddingHorizontal: SIZES.space6,
    backgroundColor: COLORS.danger + '30',
    borderRadius: SIZES.radius, borderWidth: 1, borderColor: COLORS.danger,
  },
  sendNowText: { color: COLORS.danger, fontWeight: '700', fontSize: SIZES.md },
  statusFinal: {
    padding: SIZES.space4, borderRadius: SIZES.radius,
    borderWidth: 2, marginTop: SIZES.space4,
  },
  statusFinalText: { fontSize: SIZES.lg, fontWeight: '800', textAlign: 'center' },
});
