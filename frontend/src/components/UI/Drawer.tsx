import { ReactNode, useEffect } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Slide-in panel on desktop, bottom sheet on mobile — used for cafe details. */
export function Drawer({ open, onClose, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={`fixed z-50 bg-white dark:bg-espresso overflow-y-auto shadow-2xl transition-transform duration-200
          right-0 top-0 bottom-0 w-full max-w-[420px]
          md:translate-x-0
          ${open ? 'translate-x-0' : 'translate-x-full'}
          max-md:top-auto max-md:h-[88vh] max-md:rounded-t-2xl max-md:max-w-full
          ${open ? 'max-md:translate-y-0' : 'max-md:translate-y-full'}
        `}
      >
        {children}
      </div>
    </>
  );
}
