"use client";

import React from 'react';
import Link from 'next/link';
import { mockPalettes } from '@/lib/mock/palettes';
import PaletteCard from './PaletteCard';

export default function RecentPalettes() {
  // Sort by createdAt descending and take top 3
  const recentPalettes = [...mockPalettes]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  if (recentPalettes.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-6 px-4 md:px-8">
        <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
          Recent Palettes
        </h2>
        <Link href="#library" className="text-sm font-medium text-black/50 hover:text-black transition-colors">
          See all →
        </Link>
      </div>
      
      {/* Horizontally scrollable strip */}
      <div className="flex overflow-x-auto hide-scrollbar gap-4 md:gap-6 px-4 md:px-8 pb-8 snap-x">
        {recentPalettes.map((palette) => (
          <div key={palette.id} className="w-[240px] md:w-[280px] shrink-0 snap-start h-[260px]">
            <PaletteCard palette={palette} />
          </div>
        ))}
      </div>
    </section>
  );
}
