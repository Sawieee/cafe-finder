import { CafeFilters } from '../../types/cafe';

interface SearchFiltersProps {
  filters: CafeFilters;
  onChange: (filters: CafeFilters) => void;
}

const RADIUS_OPTIONS = [
  { value: 500, label: '500 m' },
  { value: 1000, label: '1 km' },
  { value: 2000, label: '2 km' },
  { value: 5000, label: '5 km' },
  { value: 10000, label: '10 km' },
];

const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 3.5, label: '3.5+' },
  { value: 4, label: '4.0+' },
  { value: 4.5, label: '4.5+' },
];

const SORT_OPTIONS: { value: CafeFilters['sort']; label: string }[] = [
  { value: 'distance', label: 'Nearest' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'reviews', label: 'Most reviewed' },
];

const chipClass =
  'text-xs px-3 py-1.5 rounded-full border border-black/10 bg-creamDim appearance-none pr-5 bg-no-repeat bg-[right_8px_center]';

export function SearchFilters({ filters, onChange }: SearchFiltersProps) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      <select
        className={chipClass}
        value={filters.radius}
        onChange={(e) => onChange({ ...filters, radius: Number(e.target.value) })}
        aria-label="Search radius"
      >
        {RADIUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <select
        className={chipClass}
        value={filters.minRating}
        onChange={(e) => onChange({ ...filters, minRating: Number(e.target.value) })}
        aria-label="Minimum rating"
      >
        {RATING_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>

      <button
        onClick={() => onChange({ ...filters, openNow: !filters.openNow })}
        aria-pressed={filters.openNow}
        className={`text-xs px-3 py-1.5 rounded-full border ${
          filters.openNow ? 'bg-roast text-cream border-roast' : 'bg-creamDim border-black/10'
        }`}
      >
        Open now
      </button>

      <select
        className={chipClass}
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value as CafeFilters['sort'] })}
        aria-label="Sort cafes by"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
