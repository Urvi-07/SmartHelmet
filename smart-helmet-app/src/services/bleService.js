/**
 * BLE Service — Architecture for ESP32 Bluetooth Low Energy connection
 *
 * For the hackathon demo, this is a simulation layer.
 * When real ESP32 hardware is available, install react-native-ble-plx
 * and uncomment the BLE code sections.
 *
 * ESP32 BLE Setup:
 *   - Service UUID:       "4FAFC201-1FB5-459E-8FCC-C5C9C331914B"
 *   - Characteristic UUID:"BEB5483E-36E1-4688-B7F5-EA07361B26A8"
 *   - ESP32 writes "ACCIDENT_DETECTED" or "IDLE" to characteristic
 *   - App subscribes to notifications on that characteristic
 *
 * WiFi/Firebase path (current demo):
 *   Firebase RTDB: /helmet/{uid}/status = "ACCIDENT_DETECTED"
 *   → HelmetContext.js listens and triggers alert automatically
 */

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
export const BLE_SERVICE_UUID      = '4FAFC201-1FB5-459E-8FCC-C5C9C331914B';
export const BLE_CHAR_UUID         = 'BEB5483E-36E1-4688-B7F5-EA07361B26A8';
export const ACCIDENT_SIGNAL       = 'ACCIDENT_DETECTED';
export const IDLE_SIGNAL           = 'IDLE';

// ─── SIMULATED BLE STATE ─────────────────────────────────────────────────────
let _simulatedConnected = false;

export function isSimulatedConnected() {
  return _simulatedConnected;
}

export async function simulateBLEConnect() {
  await new Promise(r => setTimeout(r, 1500)); // fake delay
  _simulatedConnected = true;
  return { name: 'SmartHelmet-ESP32', id: 'XX:XX:XX:XX:XX:XX' };
}

export async function simulateBLEDisconnect() {
  _simulatedConnected = false;
}

/**
 * REAL BLE IMPLEMENTATION (uncomment when using actual ESP32 + react-native-ble-plx):
 *
 * import { BleManager } from 'react-native-ble-plx';
 * import { Buffer } from 'buffer';
 *
 * const manager = new BleManager();
 *
 * export async function scanAndConnect(onAccidentDetected) {
 *   return new Promise((resolve, reject) => {
 *     manager.startDeviceScan(null, null, (error, device) => {
 *       if (error) { reject(error); return; }
 *       if (device.name && device.name.includes('SmartHelmet')) {
 *         manager.stopDeviceScan();
 *         device.connect()
 *           .then(d => d.discoverAllServicesAndCharacteristics())
 *           .then(d => {
 *             d.monitorCharacteristicForService(
 *               BLE_SERVICE_UUID, BLE_CHAR_UUID,
 *               (err, char) => {
 *                 if (err) return;
 *                 const value = Buffer.from(char.value, 'base64').toString('utf-8');
 *                 if (value === ACCIDENT_SIGNAL) onAccidentDetected();
 *               }
 *             );
 *             resolve(d);
 *           });
 *       }
 *     });
 *     setTimeout(() => { manager.stopDeviceScan(); reject(new Error('Device not found')); }, 10000);
 *   });
 * }
 */
