import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import COLORS from '../constants/colors';
import { SIZES } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const navigation = useNavigation();
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.5)).current;
  const ringOpacity = useRef(new Animated.Value(0.8)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 60,
        friction: 6,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Subtitle fade in
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      // Pulse ring animation
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(ringScale, { toValue: 1.6, duration: 1000, useNativeDriver: true }),
            Animated.timing(ringOpacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(ringScale, { toValue: 0.5, duration: 0, useNativeDriver: true }),
            Animated.timing(ringOpacity, { toValue: 0.8, duration: 0, useNativeDriver: true }),
          ]),
        ])
      ).start();

      // Navigate after 2.8 seconds
      const timer = setTimeout(() => navigation.replace('Login'), 2800);
      return () => clearTimeout(timer);
    });
  }, []);

  return (
    <LinearGradient colors={[COLORS.background, '#0D1526', COLORS.background]} style={styles.container}>
      {/* Ambient glow */}
      <View style={styles.ambientGlow} />

      {/* Pulse ring */}
      <Animated.View
        style={[styles.ring, { transform: [{ scale: ringScale }], opacity: ringOpacity }]}
      />

      {/* Helmet icon */}
      <Animated.View style={{ transform: [{ scale: logoScale }], opacity: logoOpacity }}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={COLORS.gradientBlue}
            style={styles.logoGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoEmoji}>⛑️</Text>
          </LinearGradient>
        </View>
      </Animated.View>

      {/* App name */}
      <Animated.View style={{ opacity: logoOpacity, marginTop: 32 }}>
        <Text style={styles.appName}>SmartHelmet</Text>
        <Text style={styles.tagline}>IoT Safety System</Text>
      </Animated.View>

      {/* Subtitle */}
      <Animated.View style={[styles.subtitleContainer, { opacity: subtitleOpacity }]}>
        <View style={styles.dot} />
        <Text style={styles.subtitle}>Powered by ESP32 + Firebase</Text>
        <View style={styles.dot} />
      </Animated.View>

      {/* Bottom loader */}
      <Animated.View style={[styles.loadingBar, { opacity: subtitleOpacity }]}>
        <LinearGradient
          colors={COLORS.gradientBlue}
          style={styles.loadingFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ambientGlow: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: COLORS.primary,
    opacity: 0.07,
  },
  ring: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: COLORS.primary,
    opacity: 0.5,
  },
  logoContainer: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 20,
  },
  logoGradient: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: {
    fontSize: 56,
  },
  appName: {
    fontSize: SIZES['3xl'],
    color: COLORS.textPrimary,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: SIZES.md,
    color: COLORS.primary,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  subtitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 40,
    gap: 8,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textMuted,
  },
  subtitle: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    letterSpacing: 1,
  },
  loadingBar: {
    position: 'absolute',
    bottom: 60,
    width: width * 0.5,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.surfaceLight,
    overflow: 'hidden',
  },
  loadingFill: {
    width: '100%',
    height: '100%',
    borderRadius: 2,
  },
});
