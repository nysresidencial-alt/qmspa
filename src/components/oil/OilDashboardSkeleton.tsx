"use client";

export function OilDashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Cargando telemetría de aceites">
      {/* Header skeleton */}
      <div className="rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-28 rounded-xl skeleton-shimmer" />
          <div className="space-y-2">
            <div className="h-3 w-36 rounded-full skeleton-shimmer" />
            <div className="h-6 w-64 rounded-lg skeleton-shimmer" />
          </div>
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-full skeleton-shimmer" />
          <div className="h-9 w-28 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {/* Filter bar skeleton */}
      <div className="h-14 rounded-[18px] bg-[var(--surface)] border border-[var(--line)] p-3 flex items-center gap-3">
        <div className="h-8 w-44 rounded-full skeleton-shimmer" />
        <div className="h-8 w-32 rounded-full skeleton-shimmer" />
        <div className="h-8 w-36 rounded-full skeleton-shimmer hidden sm:block" />
      </div>

      {/* Bento KPI grid skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] p-5 space-y-3"
          >
            <div className="flex justify-between">
              <div className="h-3 w-28 rounded skeleton-shimmer" />
              <div className="h-7 w-7 rounded-lg skeleton-shimmer" />
            </div>
            <div className="h-8 w-32 rounded-lg skeleton-shimmer" />
            <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          </div>
        ))}
      </div>

      {/* Bento charts skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 h-[340px] rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-4 w-56 rounded skeleton-shimmer" />
            <div className="h-3 w-80 rounded skeleton-shimmer" />
          </div>
          <div className="h-[230px] w-full rounded-xl skeleton-shimmer" />
        </div>
        <div className="lg:col-span-4 h-[340px] rounded-[22px] bg-[var(--surface)] border border-[var(--line)] p-5 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-4 w-44 rounded skeleton-shimmer" />
            <div className="h-3 w-60 rounded skeleton-shimmer" />
          </div>
          <div className="h-44 w-44 mx-auto rounded-full skeleton-shimmer" />
          <div className="h-8 w-full rounded skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
