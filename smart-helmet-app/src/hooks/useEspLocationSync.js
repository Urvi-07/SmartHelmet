import { useEffect, useRef, useState } from 'react';
import { useLocation } from './useLocation';
import { DEFAULT_ESP8266_IP, sendEspLocationUpdate } from '../services/espService';
import { getContacts } from '../services/firebaseService';

export function useEspLocationSync({
  enabled = true,
  uid = null,
  espIp = DEFAULT_ESP8266_IP,
  intervalMs = 5000,
} = {}) {
  const { location, error: locationError, loading } = useLocation(enabled);
  const [espStatus, setEspStatus] = useState('disconnected');
  const [espSyncError, setEspSyncError] = useState(null);
  const [espLastSyncAt, setEspLastSyncAt] = useState(null);
  const [contactCount, setContactCount] = useState(0);

  const locationRef = useRef(null);
  const contactsRef = useRef([]);
  const inFlightRef = useRef(false);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

  useEffect(() => {
    if (!enabled || !uid) {
      contactsRef.current = [];
      setContactCount(0);
      return undefined;
    }

    let active = true;

    const loadContacts = async () => {
      try {
        const contacts = await getContacts(uid);
        if (!active) {
          return;
        }
        contactsRef.current = contacts || [];
        setContactCount((contacts || []).length);
      } catch {
        if (!active) {
          return;
        }
        contactsRef.current = [];
        setContactCount(0);
      }
    };

    void loadContacts();
    const contactsRefreshId = setInterval(loadContacts, 30000);

    return () => {
      active = false;
      clearInterval(contactsRefreshId);
    };
  }, [enabled, uid]);

  useEffect(() => {
    if (!enabled) {
      setEspStatus('disconnected');
      return undefined;
    }

    let mounted = true;

    const syncLocation = async () => {
      const currentLocation = locationRef.current;
      if (!currentLocation?.coords || inFlightRef.current) {
        return;
      }

      inFlightRef.current = true;
      try {
        const result = await sendEspLocationUpdate({
          espIp,
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          contacts: contactsRef.current,
        });

        if (!mounted) {
          return;
        }

        if (result.ok) {
          setEspStatus('connected');
          setEspSyncError(null);
          setEspLastSyncAt(Date.now());
        } else {
          setEspStatus('disconnected');
          setEspSyncError(result.error || `ESP responded with ${result.status ?? 'no response'}`);
        }
      } catch (error) {
        if (mounted) {
          setEspStatus('disconnected');
          setEspSyncError(error.message);
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    void syncLocation();
    const intervalId = setInterval(syncLocation, intervalMs);

    return () => {
      mounted = false;
      clearInterval(intervalId);
    };
  }, [enabled, espIp, intervalMs]);

  return {
    location,
    locationLoading: loading,
    locationError,
    espStatus,
    espSyncError,
    espLastSyncAt,
    contactCount,
    espIp,
  };
}