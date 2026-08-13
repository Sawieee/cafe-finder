import { useState } from 'react';
import { photoUrl } from '../../services/api';

interface CafePhotosProps {
  photoRefs: string[];
}

export function CafePhotos({ photoRefs }: CafePhotosProps) {
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});

  if (!photoRefs.length) {
    return (
      <div className="h-44 bg-creamDim flex items-center justify-center text-4xl text-espresso/40">☕</div>
    );
  }

  return (
    <div className="h-44 flex gap-1 overflow-x-auto snap-x">
      {photoRefs.map((ref, i) => (
        <div key={ref} className="relative flex-shrink-0 w-full snap-start bg-creamDim">
          {!loaded[i] && <div className="absolute inset-0 animate-pulse bg-creamDim" />}
          <img
            src={photoUrl(ref, 800)}
            alt=""
            className="w-full h-44 object-cover"
            onLoad={() => setLoaded((l) => ({ ...l, [i]: true }))}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ))}
    </div>
  );
}
