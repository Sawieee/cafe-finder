import { Cafe } from '../../types/cafe';
import { CafeCard } from './CafeCard';
import { CafeListSkeleton } from '../UI/Skeleton';
import { EmptyState } from '../UI/EmptyState';

interface CafeListProps {
  cafes: Cafe[];
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRetry: () => void;
  onExpandRadius: () => void;
}

export function CafeList({ cafes, loading, error, selectedId, onSelect, onRetry, onExpandRadius }: CafeListProps) {
  if (loading) return <CafeListSkeleton />;

  if (error) {
    return (
      <EmptyState
        title="We couldn't load cafes right now"
        description={error}
        action={{ label: 'Retry', onClick: onRetry }}
      />
    );
  }

  if (!cafes.length) {
    return (
      <EmptyState
        title="No coffee nearby"
        description="We couldn't find coffee shops in this area. Try expanding your search radius."
        action={{ label: 'Expand search radius', onClick: onExpandRadius }}
      />
    );
  }

  return (
    <div className="px-3 pb-24 overflow-y-auto flex-1">
      {cafes.map((cafe) => (
        <CafeCard key={cafe.id} cafe={cafe} selected={cafe.id === selectedId} onSelect={onSelect} />
      ))}
    </div>
  );
}
