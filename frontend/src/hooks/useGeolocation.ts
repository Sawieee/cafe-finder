import { useCallback, useEffect, useRef, useState } from 'react';
import { UserLocation, LocationPermissionState } from '../types/location';

interface UseGeolocationOptions {
  /** Meters of movement before we bother updating state at all. */
  minMoveMeters?: number;
}

function toUserLocation(pos: GeolocationPosition): UserLocation {
  return {
    latitude: pos.coords.latitude,
    longitude: pos.coords.longitude,
    accuracy: pos.coords.accuracy,
    heading: pos.coords.heading,
    speed: pos.coords.speed,
    timestamp: pos.timestamp,
  };
}

export function useGeolocation({ minMoveMeters = 5 }: UseGeolocationOptions = {}) {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const [permission, setPermission] = useState<LocationPermissionState>('idle');
  const [tracking, setTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const lastRef = useRef<UserLocation | null>(null);

  const handleSuccess = useCallback(
    (pos: GeolocationPosition) => {
      const next = toUserLocation(pos);
      const last = lastRef.current;
      if (last) {
        const moved = haversine(last, next);
        if (moved < minMoveMeters) {
          lastRef.current = next; // still update accuracy/timestamp silently
          return;
        }
      }
      lastRef.current = next;
      setLocation(next);
      setPermission('granted');
    },
    [minMoveMeters]
  );

  const handleError = useCallback((err: GeolocationPositionError) => {
    setPermission(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable');
  }, []);

  const requestOnce = useCallback(() => {
    if (!navigator.geolocation) {
      setPermission('unavailable');
      return;
    }
    setPermission('requesting');
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 15000,
    });
  }, [handleSuccess, handleError]);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setPermission('unavailable');
      return;
    }
    if (watchIdRef.current != null) return;
    watchIdRef.current = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      maximumAge: 10000,
      timeout: 20000,
    });
    setTracking(true);
  }, [handleSuccess, handleError]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTracking(false);
  }, []);

  useEffect(() => stopTracking, [stopTracking]);

  return { location, permission, tracking, requestOnce, startTracking, stopTracking };
}

function haversine(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}
