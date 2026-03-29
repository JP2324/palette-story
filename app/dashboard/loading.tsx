import React from 'react';

export default function DashboardLoading() {
  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 md:gap-16 max-w-[1600px] mx-auto px-4 md:px-8 w-full">
      {/* Recent Palettes Skeleton */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 w-48 bg-black/5 rounded-lg animate-pulse"></div>
          <div className="h-4 w-16 bg-black/5 rounded animate-pulse"></div>
        </div>
        <div className="flex gap-4 md:gap-6 overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-[240px] md:w-[280px] shrink-0 h-[260px] bg-black/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </section>

      {/* Library Grid Skeleton */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 w-40 bg-black/5 rounded-lg animate-pulse"></div>
          <div className="h-10 w-32 bg-black/5 rounded-full animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[280px] bg-black/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </section>
    </div>
  );
}
