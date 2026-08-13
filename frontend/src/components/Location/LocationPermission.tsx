import { LocationPermissionState } from '../../types/location';
import { Button } from '../UI/Button';

interface LocationPermissionProps {
  state: LocationPermissionState;
  onRequest: () => void;
  onSkip: () => void;
  dismissed?: boolean;
}

export function LocationPermission({ state, onRequest, onSkip }: LocationPermissionProps) {
  if (state === 'granted') return null;

  const denied = state === 'denied' || state === 'unavailable';

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-5">
      <div className="bg-white rounded-3xl max-w-[380px] w-full p-7 text-center shadow-2xl">
        <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl bg-gradient-to-br from-brass to-roast">
          ☕
        </div>
        {denied ? (
          <>
            <h2 className="font-display text-xl font-semibold mb-2">Location access is disabled</h2>
            <p className="text-sm text-espresso/60 mb-5 leading-relaxed">
              You can still search for cafes manually, or try again if you've changed your browser's permission.
            </p>
            <Button className="w-full mb-2.5" onClick={onRequest}>
              Try again
            </Button>
            <Button variant="secondary" className="w-full" onClick={onSkip}>
              Search a location
            </Button>
          </>
        ) : (
          <>
            <h2 className="font-display text-xl font-semibold mb-2">Find cafes near you</h2>
            <p className="text-sm text-espresso/60 mb-5 leading-relaxed">
              Allow Cafe Finder to access your location so we can show the best coffee shops nearby.
            </p>
            <Button className="w-full mb-2.5" onClick={onRequest} disabled={state === 'requesting'}>
              {state === 'requesting' ? 'Locating…' : 'Use my location'}
            </Button>
            <Button variant="secondary" className="w-full" onClick={onSkip}>
              Search manually instead
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
