import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../../firebase';

/**
 * useAccidentDetection — Subscribes to Firebase RTDB helmet signal.
 * When ESP32 (or test trigger) writes "ACCIDENT_DETECTED" to
 * /helmet/{uid}/status, this hook fires onDetected callback.
 *
 * This hook is used internally by HelmetContext.
 * Use HelmetContext in screens/components instead of this hook directly.
 */
export function useAccidentDetection(uid, onDetected) {
  const [status, setStatus]   = useState('DISCONNECTED');
  const [battery, setBattery] = useState(null);
  const [lastSeen, setLastSeen] = useState(null);

  useEffect(() => {
    if (!uid) return;
    const helmetRef = ref(rtdb, `helmet/${uid}`);
    const unsubscribe = onValue(helmetRef, (snapshot) => {
      if (!snapshot.exists()) return;
      const data = snapshot.val();
      setStatus(data.status || 'DISCONNECTED');
      setBattery(data.battery ?? null);
      setLastSeen(data.lastSeen ?? null);

      if (data.status === 'ACCIDENT_DETECTED') {
        onDetected?.();
      }
    });
    return () => unsubscribe();
  }, [uid]);

  return { status, battery, lastSeen };
}
