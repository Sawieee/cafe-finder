import { ReactNode } from 'react';
import { Cafe, CafeDetails as CafeDetailsType } from '../../types/cafe';
import { UserLocation } from '../../types/location';
import { formatDistance } from '../../utils/formatDistance';
import { CafePhotos } from './CafePhotos';
import { CafeActions } from './CafeActions';

interface CafeDetailsProps {
  cafe: Cafe;
  details: CafeDetailsType | null;
  loading: boolean;
  userLocation: UserLocation | null;
  favorited: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}

export function CafeDetails({ cafe, details, loading, userLocation, favorited, onToggleFavorite, onClose }: CafeDetailsProps) {
  return (
    <div>
      <div className="relative">
        <CafePhotos photoRefs={details?.photos ?? (cafe.photoRef ? [cafe.photoRef] : [])} />
        <button
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-espresso"
        >
          ✕
        </button>
      </div>

      <div className="p-5">
        <h2 className="font-display text-xl font-semibold mb-1">{cafe.name}</h2>
        <div className="flex items-center gap-2 text-[13px] text-espresso/60 mb-3 flex-wrap">
          {cafe.rating ? (
            <>
              <span className="text-brass font-semibold">★ {cafe.rating.toFixed(1)}</span>
              <span>({cafe.reviewCount ?? 0} reviews)</span>
            </>
          ) : (
            <span>No ratings yet</span>
          )}
          {cafe.priceLevel != null && <span>{'$'.repeat(cafe.priceLevel + 1)}</span>}
        </div>

        <Row icon="📍">
          {cafe.address || 'Address unavailable'}
          {cafe.distanceMeters != null && (
            <span className="font-mono"> · {formatDistance(cafe.distanceMeters)} away</span>
          )}
        </Row>

        <Row icon="🕒">
          {loading ? (
            'Loading hours…'
          ) : details?.openingHours?.length ? (
            <div className="text-[12.5px] text-espresso/60 leading-relaxed">
              {details.openingHours.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          ) : (
            'Hours not listed'
          )}
        </Row>

        <CafeActions
          cafe={cafe}
          userLocation={userLocation}
          favorited={favorited}
          onToggleFavorite={onToggleFavorite}
          phoneNumber={details?.phoneNumber ?? null}
          website={details?.website ?? null}
        />
      </div>
    </div>
  );
}

function Row({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 py-2.5 border-b border-black/10 text-[13.5px] last:border-none">
      <span className="w-5 flex-shrink-0 text-center opacity-75">{icon}</span>
      <span>{children}</span>
    </div>
  );
}
