export function CafeCardSkeleton() {
  return <div className="h-[88px] rounded-2xl mb-2 bg-creamDim animate-pulse" />;
}

export function CafeListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <CafeCardSkeleton key={i} />
      ))}
    </div>
  );
}
