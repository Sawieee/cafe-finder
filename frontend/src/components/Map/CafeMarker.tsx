import { useEffect, useRef } from 'react';
import { Cafe } from '../../types/cafe';
import { cafeMarkerIcon } from './mapStyle';

interface CafeMarkerLayerProps {
  map: google.maps.Map | null;
  cafes: Cafe[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** Draws/updates one marker per cafe and keeps the selected marker visually distinct. */
export function CafeMarkerLayer({ map, cafes, selectedId, onSelect }: CafeMarkerLayerProps) {
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());

  useEffect(() => {
    if (!map) return;

    // Remove markers for cafes no longer in the result set.
    const currentIds = new Set(cafes.map((c) => c.id));
    markersRef.current.forEach((marker, id) => {
      if (!currentIds.has(id)) {
        marker.setMap(null);
        markersRef.current.delete(id);
      }
    });

    cafes.forEach((cafe) => {
      let marker = markersRef.current.get(cafe.id);
      if (!marker) {
        marker = new google.maps.Marker({
          position: { lat: cafe.latitude, lng: cafe.longitude },
          map,
          title: cafe.name,
        });
        marker.addListener('click', () => onSelect(cafe.id));
        markersRef.current.set(cafe.id, marker);
      }
      marker.setIcon(cafeMarkerIcon(cafe.id === selectedId));
    });
  }, [map, cafes, selectedId, onSelect]);

  useEffect(() => {
    const markers = markersRef.current;
    return () => {
      markers.forEach((m) => m.setMap(null));
      markers.clear();
    };
  }, []);

  return null;
}
