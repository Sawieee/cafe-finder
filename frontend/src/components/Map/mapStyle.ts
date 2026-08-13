/** Muted warm map theme so brown/brass cafe markers stay legible and the coffee palette holds. */
export const mapStyle: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#F6EFE3' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b5b4c' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#F6EFE3' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#f2e8d8' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#cfe0df' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

export function cafeMarkerIcon(selected: boolean): google.maps.Symbol {
  return {
    path: 'M4 -10 C -6 -10 -10 -2 -6 6 C -3 12 3 12 6 6 C 10 -2 6 -10 -4 -10 Z',
    fillColor: selected ? '#C08A3E' : '#5C3A28',
    fillOpacity: 1,
    strokeColor: '#fff',
    strokeWeight: 2,
    scale: selected ? 1.5 : 1.15,
    anchor: new google.maps.Point(0, 6),
  };
}
