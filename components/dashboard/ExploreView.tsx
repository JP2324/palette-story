"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

type ExplorePalette = {
  _id: string;
  name: string;
  colors: string[];
  origin: string;
  narrativeExcerpt: string;
  authorName: string;
  remixCount: number;
  createdAt: string;
};

type ExploreData = {
  spotlight: ExplorePalette | null;
  palettes: ExplorePalette[];
  hasMore: boolean;
  page: number;
  total: number;
};

const PAGE_LIMIT = 8;

function getOriginColor(origin: string) {
  switch (origin) {
    case 'Photo': return { bg: '#A5B4C7', text: '#2C3A4D' };
    case 'Music': return { bg: '#E6B95C', text: '#5C4716' };
    case 'Fragrance': return { bg: '#E2B6B3', text: '#5C3835' };
    case 'Moment': return { bg: '#B0C4B1', text: '#3E503F' };
    default: return { bg: '#EAE5D9', text: '#4A463B' };
  }
}

function CommunityPaletteCard({ palette, onRemix }: { palette: ExplorePalette; onRemix: (colors: string[], sourcePaletteId: string) => void }) {
  const originStyles = getOriginColor(palette.origin);

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white border border-black/5 rounded-2xl overflow-hidden flex flex-col h-full"
    >
      {/* Color Strip */}
      <div className="flex w-full h-20">
        {palette.colors.map((color: string, index: number) => (
          <div key={index} style={{ backgroundColor: color, flex: 1 }} />
        ))}
      </div>

      {/* Info Area */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-3 gap-2">
          <h3 className="font-display font-medium text-lg text-black/90 leading-tight">
            {palette.name}
          </h3>
          <span 
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
            style={{ backgroundColor: originStyles.bg, color: originStyles.text }}
          >
            {palette.origin}
          </span>
        </div>
        
        {palette.narrativeExcerpt && (
          <p className="font-serif italic text-sm text-black/60 line-clamp-2 mb-4">
            &ldquo;{palette.narrativeExcerpt}&rdquo;
          </p>
        )}

        <div className="flex items-center justify-between mt-auto mb-4">
          <span className="text-xs font-medium text-black/50">by {palette.authorName}</span>
          <span className="text-xs font-medium text-[#E6B95C]">↺ {palette.remixCount}</span>
        </div>

        <button
          onClick={() => onRemix(palette.colors, palette._id)}
          className="w-full bg-transparent border border-black/10 text-black/80 text-xs font-bold uppercase tracking-widest py-2.5 rounded-full hover:bg-black/5 transition-colors"
        >
          Write Your Story
        </button>
      </div>
    </motion.div>
  );
}

function SpotlightSkeleton() {
  return (
    <div className="bg-[#EAE5D9] rounded-[2rem] p-6 md:p-10 lg:p-12 flex flex-col md:flex-row gap-8 justify-between items-center md:items-start border border-black/5 animate-pulse">
      <div className="flex-1 w-full">
        <div className="h-3 w-24 bg-black/10 rounded mb-4" />
        <div className="h-10 w-3/4 bg-black/10 rounded mb-4" />
        <div className="h-5 w-2/3 bg-black/10 rounded mb-6" />
        <div className="h-4 w-1/3 bg-black/10 rounded" />
      </div>
      <div className="w-full max-w-[280px] md:w-[200px] shrink-0 h-[100px] bg-black/10 rounded-2xl md:rounded-3xl" />
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="bg-white border border-black/5 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-20 bg-black/5" />
      <div className="p-5">
        <div className="flex justify-between mb-3">
          <div className="h-5 w-2/3 bg-black/5 rounded" />
          <div className="h-5 w-16 bg-black/5 rounded-full" />
        </div>
        <div className="h-4 w-full bg-black/5 rounded mb-2" />
        <div className="h-4 w-1/2 bg-black/5 rounded mb-4" />
        <div className="flex justify-between mb-4">
          <div className="h-3 w-16 bg-black/5 rounded" />
          <div className="h-3 w-10 bg-black/5 rounded" />
        </div>
        <div className="h-9 w-full bg-black/5 rounded-full" />
      </div>
    </div>
  );
}

export default function ExploreView({ onRemix }: { onRemix: (colors: string[], sourcePaletteId: string) => void }) {
  const [spotlight, setSpotlight] = useState<ExplorePalette | null>(null);
  const [palettes, setPalettes] = useState<ExplorePalette[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExplorePage = useCallback(async (pageNum: number, append: boolean) => {
    try {
      const res = await fetch(`/api/palettes/explore?page=${pageNum}&limit=${PAGE_LIMIT}`);

      if (!res.ok) {
        throw new Error("Failed to fetch explore data");
      }

      const data: ExploreData = await res.json();

      if (!append) {
        setSpotlight(data.spotlight);
        setPalettes(data.palettes);
      } else {
        setPalettes((prev) => [...prev, ...data.palettes]);
      }

      setPage(data.page);
      setHasMore(data.hasMore);
    } catch (err) {
      console.error("Explore fetch error:", err);
      if (!append) {
        setError("Something went wrong loading explore data. Please try refreshing.");
      }
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    fetchExplorePage(1, false).finally(() => setIsLoading(false));
  }, [fetchExplorePage]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setIsLoadingMore(true);
    await fetchExplorePage(nextPage, true);
    setIsLoadingMore(false);
  };

  // --- Loading State ---
  if (isLoading) {
    return (
      <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 max-w-[1600px] mx-auto w-full px-4 md:px-8">
        <section>
          <div className="h-10 w-48 bg-black/5 rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-80 bg-black/5 rounded animate-pulse" />
        </section>
        <SpotlightSkeleton />
        <section>
          <div className="h-6 w-56 bg-black/5 rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-64 bg-black/5 rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // --- Error State ---
  if (error) {
    return (
      <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col items-center justify-center gap-4 max-w-[1600px] mx-auto w-full px-4 md:px-8 min-h-[400px]">
        <p className="font-display font-medium text-xl text-black/70">Unable to load data</p>
        <p className="text-black/50 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 max-w-[1600px] mx-auto w-full px-4 md:px-8">
      {/* Header */}
      <section>
        <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90 mb-2">Explore</h2>
        <p className="text-black/50 text-sm md:text-base font-medium">One palette. Infinite stories. See what others are feeling.</p>
      </section>

      {/* Spotlight — Today's Palette */}
      {spotlight && (
        <section>
          <motion.div 
            whileHover={{ scale: 1.005 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-[#EAE5D9] rounded-[2rem] p-6 md:p-10 lg:p-12 flex flex-col md:flex-row gap-8 justify-between items-center md:items-start border border-black/5"
          >
            <div className="flex-1 text-center md:text-left">
              <span className="inline-block text-[#E6B95C] text-[10px] font-bold uppercase tracking-widest mb-4">
                Today&apos;s Palette
              </span>
              <h3 className="font-display font-bold text-3xl md:text-4xl lg:text-5xl text-black/90 mb-4 leading-tight">
                {spotlight.name}
              </h3>
              {spotlight.narrativeExcerpt && (
                <p className="font-serif italic text-lg md:text-xl text-black/70 mb-6 font-medium">
                  &ldquo;{spotlight.narrativeExcerpt}&rdquo;
                </p>
              )}
              <div className="flex items-center justify-center md:justify-start gap-4 text-sm font-medium">
                <span className="text-black/60">{spotlight.origin}</span>
                <span className="text-black/20">•</span>
                <span className="text-black/60">{spotlight.remixCount} remixes</span>
              </div>
            </div>

            <div className="w-full max-w-[280px] md:w-[200px] shrink-0 h-[100px] rounded-2xl md:rounded-3xl overflow-hidden flex shadow-sm border border-black/5">
              {spotlight.colors.map((color, index) => (
                <div key={index} className="flex-1" style={{ backgroundColor: color }} />
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {/* Community Grid */}
      <section>
        <div className="mb-6">
          <h2 className="font-display font-medium text-xl md:text-2xl text-black/90">
            Recent from the Community
          </h2>
          <p className="text-sm font-medium text-black/50 mt-1">
            What others are creating right now.
          </p>
        </div>

        {palettes.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-display font-medium text-lg text-black/50">
              No palettes yet. Be the first to create one!
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-auto">
              {palettes.map((palette) => (
                <div key={palette._id} className="h-full">
                  <CommunityPaletteCard palette={palette} onRemix={onRemix} />
                </div>
              ))}
            </div>

            {/* View More */}
            {hasMore && (
              <div className="flex justify-center mt-10">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="flex items-center gap-2 bg-transparent border border-black/10 text-black/70 text-sm font-medium px-8 py-3 rounded-full hover:bg-black/5 hover:text-black/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading…
                    </>
                  ) : (
                    "View More"
                  )}
                </motion.button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
