interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center px-6 py-10 text-espresso/70">
      <div className="w-14 h-14 mx-auto mb-3 rounded-full border-[3px] border-black/10 flex items-center justify-center text-xl">
        ☕
      </div>
      <h3 className="text-espresso font-semibold text-[15px] mb-1">{title}</h3>
      <p className="text-[13px] leading-relaxed mb-3">{description}</p>
      {action && (
        <button onClick={action.onClick} className="text-sm font-semibold text-roast underline">
          {action.label}
        </button>
      )}
    </div>
  );
}
