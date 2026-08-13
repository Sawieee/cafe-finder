import { UserLocation } from '../../types/location';

interface LocationStatusProps {
  location: UserLocation | null;
  tracking: boolean;
}

export function LocationStatus({ location, tracking }: LocationStatusProps) {
  if (!location) return null;

  const accuracy = Math.round(location.accuracy);
  const label = tracking ? (accuracy > 100 ? `low accuracy (±${accuracy}m)` : `live · ±${accuracy}m`) : 'tracking paused';

  return (
    <div className="absolute top-3.5 left-3.5 z-10 bg-white rounded-full px-3.5 py-1.5 text-xs shadow-lg flex items-center gap-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${tracking ? 'bg-sage' : 'bg-espresso/30'}`} />
      <span className="font-mono">{label}</span>
    </div>
  );
}
