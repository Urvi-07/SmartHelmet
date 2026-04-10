import { useState, useEffect, useRef } from 'react';
import { BLE_SERVICE_UUID, BLE_CHAR_UUID, ACCIDENT_SIGNAL } from '../services/bleService';

/**
 * useBLE — Bluetooth Low Energy hook for ESP32 helmet connection.
 *
 * CURRENT MODE: Simulation (no real hardware needed for hackathon demo).
 * See bleService.js for the real react-native-ble-plx implementation.
 *
 * When real ESP32 is available:
 * 1. npm install react-native-ble-plx
 * 2. Uncomment the BleManager sections in bleService.js
 * 3. Replace the simulation logic below with scanAndConnect()
 */
export function useBLE(onAccidentDetected) {
  const [isConnected, setConnected] = useState(false);
  const [deviceName, setDeviceName] = useState(null);
  const [scanning, setScanning]     = useState(false);
  const [error, setError]           = useState(null);

  const connect = async () => {
    setScanning(true);
    setError(null);
    try {
      // Simulate BLE scan + connect (1.5s delay)
      await new Promise(r => setTimeout(r, 1500));
      setConnected(true);
      setDeviceName('SmartHelmet-ESP32');
    } catch (e) {
      setError(e.message);
    } finally {
      setScanning(false);
    }
  };

  const disconnect = () => {
    setConnected(false);
    setDeviceName(null);
  };

  // Simulate receiving accident signal for testing
  const simulateAccidentSignal = () => {
    if (onAccidentDetected) onAccidentDetected();
  };

  return {
    isConnected,
    deviceName,
    scanning,
    error,
    connect,
    disconnect,
    simulateAccidentSignal,
    // For judges: Real UUIDs
    serviceUUID: BLE_SERVICE_UUID,
    charUUID: BLE_CHAR_UUID,
  };
}
