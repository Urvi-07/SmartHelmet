import * as SMS from 'expo-sms';
import { getContacts } from './firebaseService';

/**
 * Send emergency SMS to all saved contacts for a given user.
 * Message includes live GPS coordinates.
 */
export async function sendEmergencySMS(uid, latitude, longitude) {
  const isAvailable = await SMS.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('SMS is not available on this device.');
  }

  // Fetch emergency contacts
  const contacts = await getContacts(uid);
  if (!contacts || contacts.length === 0) {
    throw new Error('No emergency contacts found. Please add contacts first.');
  }

  const phoneNumbers = contacts.map(c => c.phone).filter(Boolean);
  if (phoneNumbers.length === 0) {
    throw new Error('No valid phone numbers in contacts.');
  }

  const mapsLink = `https://maps.google.com/?q=${latitude},${longitude}`;
  const message =
    `🚨 EMERGENCY ALERT from SmartHelmet!\n\n` +
    `An accident has been detected.\n\n` +
    `📍 Live Location:\nLat: ${latitude.toFixed(6)}\nLng: ${longitude.toFixed(6)}\n\n` +
    `🗺️ Google Maps: ${mapsLink}\n\n` +
    `Please respond immediately or call emergency services (112).`;

  const { result } = await SMS.sendSMSAsync(phoneNumbers, message);
  return result; // 'sent' | 'cancelled' | 'unknown'
}
