export function RepairCardSkeleton() {
  return (
    <div className="flex flex-col">
      <div className="relative w-full aspect-[4/3] rounded-[18px] overflow-hidden skeleton-shimmer border border-slate-200/80 dark:border-slate-800">
        <div className="absolute top-3.5 left-3.5 h-5 w-14 rounded-md bg-slate-300/70 dark:bg-slate-700/70" />
        <div className="absolute top-3.5 right-3.5 h-5 w-16 rounded-md bg-slate-300/70 dark:bg-slate-700/70" />
      </div>
      <div className="mt-3.5 space-y-2">
        <div className="h-5 w-4/5 rounded-md skeleton-shimmer" />
        <div className="h-3.5 w-2/5 rounded-md skeleton-shimmer" />
        <div className="flex gap-1.5 pt-1">
          <div className="h-5 w-20 rounded-full skeleton-shimmer" />
          <div className="h-5 w-24 rounded-full skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export function RepairsGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9">
      {Array.from({ length: count }).map((_, i) => (
        <RepairCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function BookingSkeleton() {
  return (
    <section className="pt-24 sm:pt-32 pb-20 bg-white dark:bg-[#090d12]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3">
            <div className="h-3.5 w-36 rounded skeleton-shimmer" />
            <div className="h-12 sm:h-16 w-72 sm:w-96 rounded-xl skeleton-shimmer" />
          </div>
          <div className="space-y-2 max-w-sm w-full">
            <div className="h-4 w-full rounded skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
          </div>
        </div>

        <div className="rounded-[24px] bg-white dark:bg-[#101620] border border-slate-200 dark:border-slate-800 p-6 sm:p-12 space-y-8">
          <div className="grid grid-cols-3 gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="h-4 w-28 rounded skeleton-shimmer" />
            <div className="h-4 w-28 rounded skeleton-shimmer mx-auto" />
            <div className="h-4 w-28 rounded skeleton-shimmer ml-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-28 rounded-[20px] skeleton-shimmer" />
            <div className="h-28 rounded-[20px] skeleton-shimmer" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-[16px] skeleton-shimmer" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#090d12]">
      {/* Navbar Skeleton */}
      <div className="border-b border-slate-200 dark:border-slate-800 py-4 px-4 sm:px-8">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between">
          <div className="h-10 w-32 rounded-lg skeleton-shimmer" />
          <div className="hidden md:flex items-center gap-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-3.5 w-16 rounded skeleton-shimmer" />
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full skeleton-shimmer" />
            <div className="hidden sm:block h-9 w-36 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Hero Skeleton */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-7 w-52 rounded-full skeleton-shimmer" />
            <div className="space-y-3">
              <div className="h-14 sm:h-20 w-3/4 rounded-2xl skeleton-shimmer" />
              <div className="h-14 sm:h-20 w-full rounded-2xl skeleton-shimmer" />
            </div>
            <div className="space-y-2 max-w-lg">
              <div className="h-4 w-full rounded skeleton-shimmer" />
              <div className="h-4 w-4/5 rounded skeleton-shimmer" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-44 rounded-full skeleton-shimmer" />
              <div className="h-12 w-44 rounded-full skeleton-shimmer" />
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/11] w-full rounded-[24px] skeleton-shimmer" />
          </div>
        </div>
      </div>

      {/* Repairs Skeleton Preview */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-20">
        <RepairsGridSkeleton count={4} />
      </div>
    </div>
  );
}

export function AdminWorksSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[18px] bg-[#f8fafc] dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-3.5 space-y-3"
        >
          <div className="aspect-[4/3] w-full rounded-[12px] skeleton-shimmer" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-3/4 rounded skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded skeleton-shimmer" />
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between">
            <div className="h-3 w-16 rounded skeleton-shimmer" />
            <div className="h-4 w-4 rounded skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminAppointmentsSkeleton() {
  return (
    <div className="rounded-[22px] bg-white dark:bg-[#101620] border border-[#e2e8f0] dark:border-[#1e293b] p-4 space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-5 gap-4 py-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800/80 items-center"
        >
          <div className="h-4 w-28 rounded skeleton-shimmer" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-28 rounded skeleton-shimmer" />
            <div className="h-3 w-24 rounded skeleton-shimmer" />
          </div>
          <div className="h-5 w-24 rounded skeleton-shimmer" />
          <div className="h-7 w-24 rounded-lg skeleton-shimmer" />
          <div className="h-7 w-24 rounded-full skeleton-shimmer ml-auto" />
        </div>
      ))}
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="min-h-screen bg-white dark:bg-[#090d12]">
      <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-[1320px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-8 w-32 rounded-full skeleton-shimmer" />
            <div className="h-8 w-24 rounded skeleton-shimmer" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full skeleton-shimmer" />
            <div className="h-9 w-64 rounded-full skeleton-shimmer" />
          </div>
        </div>
      </div>
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 space-y-10">
        <div className="space-y-2">
          <div className="h-8 w-80 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-96 max-w-full rounded skeleton-shimmer" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-[420px] rounded-[22px] skeleton-shimmer" />
          <div className="lg:col-span-5 h-[420px] rounded-[22px] skeleton-shimmer" />
        </div>
        <AdminWorksSkeleton />
      </div>
    </div>
  );
}
