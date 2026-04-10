import * as Location from 'expo-location';

/**
 * Request permission and get the device's current GPS coordinates.
 * Returns an Expo Location object: { coords: { latitude, longitude, accuracy } }
 */
export async function getCurrentLocation() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied. Please enable in Settings.');
  }
  const loc = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return loc;
}

export async function getLocationAddress(lat, lng) {
  try {
    const [res] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (!res) return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    return `${res.street || ''} ${res.city || ''} ${res.region || ''}`.trim();
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

export async function startWatchingLocation(callback) {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;
  return Location.watchPositionAsync(
    { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 10 },
    callback
  );
}
