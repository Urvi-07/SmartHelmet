import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { useNavigation } from '@react-navigation/native';
import { rtdb } from '../../firebase';
import { useAuth } from './AuthContext';
import { useEspLocationSync } from '../hooks/useEspLocationSync';

const HelmetContext = createContext(null);

export const useHelmet = () => {
  const ctx = useContext(HelmetContext);
  if (!ctx) throw new Error('useHelmet must be used within HelmetProvider');
  return ctx;
};

export function HelmetProvider({ children }) {
  const { user } = useAuth();
  const navigation = useNavigation();
  const {
    espStatus,
    espSyncError,
    espLastSyncAt,
    contactCount,
    espIp,
  } = useEspLocationSync({ enabled: !!user, uid: user?.uid });

  const [helmetStatus, setHelmetStatus]   = useState('DISCONNECTED'); // IDLE | ACCIDENT_DETECTED | DISCONNECTED
  const [battery, setBattery]             = useState(null);
  const [lastSeen, setLastSeen]           = useState(null);
  const [alertActive, setAlertActive]     = useState(false);

  const alertActiveRef = useRef(false);

  // Listen to Firebase Realtime DB for helmet signals
  useEffect(() => {
    if (!user) return;

    const helmetRef = ref(rtdb, `helmet/${user.uid}`);
    const unsubscribe = onValue(helmetRef, (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.val();

      setHelmetStatus(data.status || 'DISCONNECTED');
      setBattery(data.battery ?? null);
      setLastSeen(data.lastSeen ?? null);

      // Trigger alert if accident detected and not already showing alert
      if (data.status === 'ACCIDENT_DETECTED' && !alertActiveRef.current) {
        alertActiveRef.current = true;
        setAlertActive(true);
        // Navigate to AccidentAlert screen
        navigation.navigate('AccidentAlert');
      }

      // Reset when signal clears
      if (data.status === 'IDLE' || data.status === 'DISCONNECTED') {
        alertActiveRef.current = false;
        setAlertActive(false);
      }
    });

    return () => unsubscribe();
  }, [user, navigation]);

  // Function to reset the helmet signal in RTDB after alert handled
  const resetHelmetSignal = useCallback(async () => {
    if (!user) return;
    try {
      await set(ref(rtdb, `helmet/${user.uid}/status`), 'IDLE');
    } catch (e) {
      console.log('Reset helmet signal error:', e.message);
    }
    alertActiveRef.current = false;
    setAlertActive(false);
  }, [user]);

  // Simulate accident for testing (without ESP32 hardware)
  const triggerTestAlert = useCallback(async () => {
    if (!user) return;
    try {
      await set(ref(rtdb, `helmet/${user.uid}`), {
        status: 'ACCIDENT_DETECTED',
        battery: battery ?? 75,
        lastSeen: Date.now(),
      });
    } catch (e) {
      console.log('Trigger test alert error:', e.message);
    }
  }, [user, battery]);

  // Set dummy connected status on mount (for demo)
  const connectHelmet = useCallback(async () => {
    if (!user) return;
    try {
      await set(ref(rtdb, `helmet/${user.uid}`), {
        status: 'IDLE',
        battery: 82,
        lastSeen: Date.now(),
      });
    } catch (e) {
      console.log('Connect helmet error:', e.message);
    }
  }, [user]);

  return (
    <HelmetContext.Provider
      value={{
        helmetStatus,
        battery,
        lastSeen,
        alertActive,
        espStatus,
        espSyncError,
        espLastSyncAt,
        contactCount,
        espIp,
        triggerTestAlert,
        resetHelmetSignal,
        connectHelmet,
      }}
    >
      {children}
    </HelmetContext.Provider>
  );
}
