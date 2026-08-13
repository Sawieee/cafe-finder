export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
}

export type LocationPermissionState = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';
