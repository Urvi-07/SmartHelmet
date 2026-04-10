import { useState, useEffect } from 'react';
import { getCurrentLocation, startWatchingLocation } from '../services/locationService';

/**
 * Hook to access live GPS location.
 * Requests permission, fetches initial pos, optionally watches for updates.
 */
export function useLocation(watch = false) {
  const [location, setLocation] = useState(null);
  const [error, setError]       = useState(null);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    let watcher = null;

    (async () => {
      setLoading(true);
      try {
        const loc = await getCurrentLocation();
        setLocation(loc);

        if (watch) {
          watcher = await startWatchingLocation(setLocation);
        }
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    })();

    return () => {
      if (watcher) watcher.remove();
    };
  }, [watch]);

  return { location, error, loading };
}
