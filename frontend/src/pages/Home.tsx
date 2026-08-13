import { useCallback, useEffect, useState } from 'react';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNearbyCafes } from '../hooks/useNearbyCafes';
import { useCafeDetails } from '../hooks/useCafeDetails';
import { useDebounce } from '../hooks/useDebounce';
import { CafeMap } from '../components/Map/CafeMap';
import { CafeList } from '../components/Cafe/CafeList';
import { CafeDetails } from '../components/Cafe/CafeDetails';
import { SearchBar } from '../components/Search/SearchBar';
import { SearchFilters } from '../components/Search/SearchFilters';
import { LocationPermission } from '../components/Location/LocationPermission';
import { LocationStatus } from '../components/Location/LocationStatus';
import { Drawer } from '../components/UI/Drawer';
import { Toast } from '../components/UI/Toast';
import { CafeFilters } from '../types/cafe';
import { filterAndSortCafes } from '../utils/filterCafes';
import { favoritesStore } from '../services/favorites';

const DEFAULT_FILTERS: CafeFilters = { radius: 1000, minRating: 0, openNow: false, sort: 'distance' };

export function Home({ mapsApiKey }: { mapsApiKey: string }) {
  const [locationSkipped, setLocationSkipped] = useState(false);
  const { location, permission, tracking, requestOnce, startTracking } = useGeolocation();
  const [filters, setFilters] = useState<CafeFilters>(DEFAULT_FILTERS);
  const debouncedRadius = useDebounce(filters.radius, 300);
  const { cafes, loading, error, search, searchByText, onLocationUpdate } = useNearbyCafes(debouncedRadius);
  const { details, loading: detailsLoading, load: loadDetails, clear: clearDetails } = useCafeDetails();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [listTitle, setListTitle] = useState('Nearby cafes');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [favVersion, setFavVersion] = useState(0); // bump to force favorite-state re-renders

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  // Kick off tracking once permission is granted; feed each tick into the search hook.
  useEffect(() => {
    if (permission === 'granted') startTracking();
  }, [permission, startTracking]);

  useEffect(() => {
    if (location) onLocationUpdate({ latitude: location.latitude, longitude: location.longitude });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  const selectedCafe = cafes.find((c) => c.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    loadDetails(id);
  };

  const handleClose = () => {
    setSelectedId(null);
    clearDetails();
  };

  const handleLocateMe = () => {
    if (permission !== 'granted') {
      setLocationSkipped(false);
      requestOnce();
      return;
    }
    if (!location) {
      notify('Still finding your location…');
      return;
    }
    setListTitle('Nearby cafes');
    search({ latitude: location.latitude, longitude: location.longitude });
  };

  const handleSearchThisArea = (center: { lat: number; lng: number }) => {
    setListTitle('Cafes in this area');
    search({ latitude: center.lat, longitude: center.lng });
  };

  const handleTextSearch = async (query: string) => {
    setListTitle(`Cafes near "${query}"`);
    await searchByText(
      query,
      location ? { latitude: location.latitude, longitude: location.longitude } : undefined
    );
  };

  const handleToggleFavorite = () => {
    if (!selectedCafe) return;
    const isFav = favoritesStore.toggle(selectedCafe.id);
    setFavVersion((v) => v + 1);
    notify(isFav ? 'Saved to favorites' : 'Removed from favorites');
  };

  const visibleCafes = filterAndSortCafes(cafes, filters);

  return (
    <div className="h-screen flex flex-col">
      <header className="flex items-center gap-3 px-4 md:px-5 py-3 border-b border-black/10 bg-white flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brass to-roast flex-shrink-0" />
        <div className="flex-shrink-0 hidden sm:block">
          <h1 className="font-display text-lg font-semibold leading-none">Cafe Finder</h1>
          <p className="text-[11px] text-espresso/50 leading-none mt-1">good coffee, close by</p>
        </div>
        <SearchBar onSearch={handleTextSearch} />
      </header>

      <div className="flex flex-1 min-h-0 relative">
        <aside className="hidden md:flex w-[400px] flex-shrink-0 border-r border-black/10 flex-col bg-white">
          <div className="p-4 border-b border-black/10">
            <h2 className="text-[15px] font-semibold mb-2">{listTitle}</h2>
            <p className="text-xs text-espresso/50 mb-2.5">
              {location ? `${visibleCafes.length} cafes · ${tracking ? 'live location' : 'tracking paused'}` : 'Waiting for location…'}
            </p>
            <SearchFilters filters={filters} onChange={setFilters} />
          </div>
          <CafeList
            cafes={visibleCafes}
            loading={loading}
            error={error}
            selectedId={selectedId}
            onSelect={handleSelect}
            onRetry={() => location && search({ latitude: location.latitude, longitude: location.longitude })}
            onExpandRadius={() => setFilters((f) => ({ ...f, radius: Math.min(f.radius * 2, 10000) }))}
          />
        </aside>

        <CafeMap
          apiKey={mapsApiKey}
          userLocation={location}
          cafes={visibleCafes}
          selectedId={selectedId}
          onSelectCafe={handleSelect}
          onLocateMe={handleLocateMe}
          onSearchThisArea={handleSearchThisArea}
          followUser={permission === 'granted'}
        />

        <LocationStatus location={location} tracking={tracking} />

        {/* Mobile bottom sheet */}
        <div className="md:hidden absolute left-0 right-0 bottom-0 bg-white rounded-t-2xl shadow-2xl h-[42vh] flex flex-col z-[15]">
          <div className="flex justify-center pt-2 pb-1">
            <span className="w-9 h-1 rounded bg-black/10" />
          </div>
          <div className="px-4 pb-2">
            <h2 className="text-[15px] font-semibold mb-2">{listTitle}</h2>
            <SearchFilters filters={filters} onChange={setFilters} />
          </div>
          <CafeList
            cafes={visibleCafes}
            loading={loading}
            error={error}
            selectedId={selectedId}
            onSelect={handleSelect}
            onRetry={() => location && search({ latitude: location.latitude, longitude: location.longitude })}
            onExpandRadius={() => setFilters((f) => ({ ...f, radius: Math.min(f.radius * 2, 10000) }))}
          />
        </div>
      </div>

      <LocationPermission state={permission} onRequest={requestOnce} onSkip={() => setLocationSkipped(true)} dismissed={locationSkipped} />

      <Drawer open={!!selectedCafe} onClose={handleClose}>
        {selectedCafe && (
          <CafeDetails
            key={selectedCafe.id + favVersion}
            cafe={selectedCafe}
            details={details}
            loading={detailsLoading}
            userLocation={location}
            favorited={favoritesStore.has(selectedCafe.id)}
            onToggleFavorite={handleToggleFavorite}
            onClose={handleClose}
          />
        )}
      </Drawer>

      <Toast message={toastMsg} />
    </div>
  );
}
