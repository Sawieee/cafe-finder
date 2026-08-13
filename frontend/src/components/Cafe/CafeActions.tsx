import { Cafe } from '../../types/cafe';
import { UserLocation } from '../../types/location';

interface CafeActionsProps {
  cafe: Cafe;
  userLocation: UserLocation | null;
  favorited: boolean;
  onToggleFavorite: () => void;
  phoneNumber: string | null;
  website: string | null;
}

export function CafeActions({ cafe, userLocation, favorited, onToggleFavorite, phoneNumber, website }: CafeActionsProps) {
  const openDirections = () => {
    const origin = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : '';
    const url = `https://www.google.com/maps/dir/?api=1${
      origin ? `&origin=${origin}` : ''
    }&destination=${cafe.latitude},${cafe.longitude}&destination_place_id=${cafe.id}`;
    window.open(url, '_blank', 'noopener');
  };

  const share = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${cafe.latitude},${cafe.longitude}&query_place_id=${cafe.id}`;
    if (navigator.share) {
      navigator.share({ title: cafe.name, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 my-4">
      <button
        onClick={openDirections}
        className="flex-1 min-w-[110px] bg-roast text-cream rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5"
      >
        ↗ Directions
      </button>
      <button
        onClick={onToggleFavorite}
        className={`flex-1 min-w-[110px] rounded-xl py-2.5 text-sm font-semibold border ${
          favorited ? 'bg-rust text-white border-rust' : 'bg-creamDim border-black/10 text-espresso'
        }`}
      >
        {favorited ? '♥ Saved' : '♡ Save'}
      </button>
      <button onClick={share} className="flex-1 min-w-[110px] bg-creamDim border border-black/10 rounded-xl py-2.5 text-sm font-semibold">
        Share
      </button>
      {phoneNumber && (
        <a href={`tel:${phoneNumber}`} className="flex-1 min-w-[110px] bg-creamDim border border-black/10 rounded-xl py-2.5 text-sm font-semibold text-center">
          ☎ Call
        </a>
      )}
      {website && (
        <a
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-w-[110px] bg-creamDim border border-black/10 rounded-xl py-2.5 text-sm font-semibold text-center truncate"
        >
          🔗 Website
        </a>
      )}
    </div>
  );
}
