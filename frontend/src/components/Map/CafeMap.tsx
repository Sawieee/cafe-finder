import { useEffect, useRef, useState } from 'react';
import { loadGoogleMaps } from '../../services/googleMaps';
import { mapStyle } from './mapStyle';
import { UserMarker } from './UserMarker';
import { CafeMarkerLayer } from './CafeMarker';
import { MapControls } from './MapControls';
import { Cafe } from '../../types/cafe';
import { UserLocation } from '../../types/location';

const DEFAULT_CENTER = { lat: 15.145, lng: 120.593 }; // reasonable fallback until we know the user's position

interface CafeMapProps {
  apiKey: string;
  userLocation: UserLocation | null;
  cafes: Cafe[];
  selectedId: string | null;
  onSelectCafe: (id: string) => void;
  onLocateMe: () => void;
  onSearchThisArea: (center: { lat: number; lng: number }) => void;
  /** true once the app has recentered on the user at least once, to avoid re-snapping on every render */
  followUser: boolean;
}

export function CafeMap({
  apiKey,
  userLocation,
  cafes,
  selectedId,
  onSelectCafe,
  onLocateMe,
  onSearchThisArea,
  followUser,
}: CafeMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const pannedByUserRef = useRef(false);
  const [showSearchHere, setShowSearchHere] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps(apiKey)
      .then(() => !cancelled && setReady(true))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!ready || !containerRef.current || map) return;
    const instance = new google.maps.Map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 13,
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      styles: mapStyle,
    });
    instance.addListener('dragstart', () => {
      pannedByUserRef.current = true;
    });
    instance.addListener('idle', () => {
      if (pannedByUserRef.current) setShowSearchHere(true);
    });
    setMap(instance);
  }, [ready, map]);

  useEffect(() => {
    if (!map || !userLocation || !followUser || pannedByUserRef.current) return;
    map.panTo({ lat: userLocation.latitude, lng: userLocation.longitude });
    if (map.getZoom()! < 14) map.setZoom(15);
  }, [map, userLocation, followUser]);

  const handleLocateMe = () => {
    pannedByUserRef.current = false;
    setShowSearchHere(false);
    onLocateMe();
  };

  const handleSearchHere = () => {
    if (!map) return;
    const c = map.getCenter();
    if (!c) return;
    setShowSearchHere(false);
    pannedByUserRef.current = false;
    onSearchThisArea({ lat: c.lat(), lng: c.lng() });
  };

  if (loadError) {
    return (
      <div className="flex-1 flex items-center justify-center text-center p-6 text-espresso/70 text-sm">
        Couldn't load Google Maps ({loadError}). Check your API key and that Maps JavaScript API is enabled.
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-w-0">
      <div ref={containerRef} className="absolute inset-0" />
      {map && <UserMarker map={map} location={userLocation} />}
      {map && <CafeMarkerLayer map={map} cafes={cafes} selectedId={selectedId} onSelect={onSelectCafe} />}
      {map && (
        <MapControls onLocateMe={handleLocateMe} showSearchHere={showSearchHere} onSearchHere={handleSearchHere} />
      )}
    </div>
  );
}
