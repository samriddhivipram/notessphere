'use client';
// src/components/shared/SkeletonLoader.tsx

export function SkeletonCard() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-4 w-24 skeleton rounded-full" />
        <div className="h-4 w-14 skeleton rounded-full" />
      </div>
      <div className="h-4 w-3/4 skeleton rounded mb-2" />
      <div className="h-3 w-full skeleton rounded mb-1" />
      <div className="h-3 w-2/3 skeleton rounded mb-4" />
      <div className="flex gap-2">
        <div className="h-3 w-20 skeleton rounded-full" />
        <div className="h-3 w-16 skeleton rounded-full" />
        <div className="h-3 w-12 skeleton rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonStat() {
  return (
    <div className="card animate-pulse">
      <div className="h-9 w-9 skeleton rounded-xl mb-3" />
      <div className="h-7 w-16 skeleton rounded mb-2" />
      <div className="h-3 w-24 skeleton rounded mb-2" />
      <div className="h-3 w-20 skeleton rounded" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-soft animate-pulse mb-2">
      <div className="w-9 h-9 skeleton rounded-xl shrink-0" />
      <div className="flex-1">
        <div className="h-3.5 w-1/2 skeleton rounded mb-1.5" />
        <div className="h-3 w-1/3 skeleton rounded" />
      </div>
      <div className="h-5 w-16 skeleton rounded-full" />
    </div>
  );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card p-0 overflow-hidden animate-pulse">
      <div className="h-10 skeleton rounded-none w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3 border-t border-soft">
          <div className="h-8 w-8 skeleton rounded-full shrink-0" />
          <div className="flex-1">
            <div className="h-3 w-1/3 skeleton rounded mb-1.5" />
            <div className="h-2.5 w-1/4 skeleton rounded" />
          </div>
          <div className="h-5 w-14 skeleton rounded-full" />
          <div className="h-5 w-12 skeleton rounded-full" />
          <div className="h-6 w-20 skeleton rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
