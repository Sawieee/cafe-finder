import { useEffect, useRef } from 'react';
import { UserLocation } from '../../types/location';

interface UserMarkerProps {
  map: google.maps.Map | null;
  location: UserLocation | null;
}

/** Renders the user's live position as a dot with an accuracy halo, imperatively (outside React's DOM). */
export function UserMarker({ map, location }: UserMarkerProps) {
  const markerRef = useRef<google.maps.Marker | null>(null);
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (!map || !location) return;
    const position = { lat: location.latitude, lng: location.longitude };

    if (!markerRef.current) {
      markerRef.current = new google.maps.Marker({
        position,
        map,
        zIndex: 999,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#2A6FDB',
          fillOpacity: 1,
          strokeColor: '#fff',
          strokeWeight: 3,
        },
      });
      circleRef.current = new google.maps.Circle({
        map,
        center: position,
        radius: location.accuracy,
        fillColor: '#2A6FDB',
        fillOpacity: 0.08,
        strokeColor: '#2A6FDB',
        strokeOpacity: 0.25,
        strokeWeight: 1,
      });
    } else {
      markerRef.current.setPosition(position);
      circleRef.current?.setCenter(position);
      circleRef.current?.setRadius(location.accuracy);
    }
  }, [map, location]);

  useEffect(
    () => () => {
      markerRef.current?.setMap(null);
      circleRef.current?.setMap(null);
    },
    []
  );

  return null;
}
