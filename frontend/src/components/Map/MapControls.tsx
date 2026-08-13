interface MapControlsProps {
  onLocateMe: () => void;
  showSearchHere: boolean;
  onSearchHere: () => void;
}

export function MapControls({ onLocateMe, showSearchHere, onSearchHere }: MapControlsProps) {
  return (
    <>
      {showSearchHere && (
        <button
          onClick={onSearchHere}
          className="absolute top-3.5 left-1/2 -translate-x-1/2 z-10 bg-roast text-cream rounded-full px-4 py-2 text-[13px] font-semibold shadow-lg"
        >
          Search this area
        </button>
      )}
      <button
        onClick={onLocateMe}
        aria-label="Locate me"
        title="Locate me"
        className="absolute right-4 bottom-4 z-10 w-11 h-11 rounded-full bg-white dark:bg-espresso border border-black/10 shadow-lg flex items-center justify-center text-lg"
      >
        ◎
      </button>
    </>
  );
}
