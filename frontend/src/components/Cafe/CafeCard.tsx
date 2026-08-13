import { Cafe } from '../../types/cafe';
import { formatDistance } from '../../utils/formatDistance';
import { photoUrl } from '../../services/api';

interface CafeCardProps {
  cafe: Cafe;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function CafeCard({ cafe, selected, onSelect }: CafeCardProps) {
  return (
    <button
      onClick={() => onSelect(cafe.id)}
      className={`w-full flex gap-3 p-3 rounded-2xl mb-2 text-left transition-colors border ${
        selected ? 'border-brass bg-creamDim' : 'border-transparent hover:bg-creamDim'
      }`}
    >
      <div
        className="w-16 h-16 rounded-xl flex-shrink-0 bg-creamDim bg-cover bg-center flex items-center justify-center text-xl"
        style={cafe.photoRef ? { backgroundImage: `url(${photoUrl(cafe.photoRef, 160)})` } : undefined}
      >
        {!cafe.photoRef && '☕'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[14.5px] truncate">{cafe.name}</p>
        <div className="flex items-center gap-2 text-[12.5px] text-espresso/60 flex-wrap">
          {cafe.rating ? (
            <>
              <span className="text-brass font-semibold">★ {cafe.rating.toFixed(1)}</span>
              <span>({cafe.reviewCount ?? 0})</span>
            </>
          ) : (
            <span>No ratings yet</span>
          )}
          {cafe.priceLevel != null && <span>{'$'.repeat(cafe.priceLevel + 1)}</span>}
        </div>
        <div className="flex items-center gap-2 text-[12.5px] mt-1">
          <span className="font-mono">{cafe.distanceMeters != null ? formatDistance(cafe.distanceMeters) : '—'}</span>
          {cafe.isOpen === true && <span className="text-sage font-semibold">● Open</span>}
          {cafe.isOpen === false && <span className="text-rust font-semibold">● Closed</span>}
        </div>
      </div>
    </button>
  );
}
