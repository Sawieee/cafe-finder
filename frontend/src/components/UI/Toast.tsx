interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <div
      className={`fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-espresso text-cream text-sm px-5 py-2.5 shadow-lg transition-all duration-200 pointer-events-none z-[200] ${
        message ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      {message}
    </div>
  );
}
