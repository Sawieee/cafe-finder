import { Home } from './pages/Home';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY as string | undefined;

export default function App() {
  if (!MAPS_API_KEY) {
    return (
      <div className="h-screen flex items-center justify-center p-6 text-center">
        <div>
          <h1 className="font-display text-xl font-semibold mb-2">Missing Google Maps API key</h1>
          <p className="text-sm text-espresso/60 max-w-sm">
            Set <code className="font-mono">VITE_GOOGLE_MAPS_BROWSER_KEY</code> in <code className="font-mono">frontend/.env</code>{' '}
            (see the README for how to create a referrer-restricted browser key), then restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  return <Home mapsApiKey={MAPS_API_KEY} />;
}
