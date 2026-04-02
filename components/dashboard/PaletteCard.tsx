"use client";

import React from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';

export type SerializedPalette = {
  _id: string;
  name: string;
  colors: string[];
  origin: "Photo" | "Music" | "Fragrance" | "Moment";
  narrativeExcerpt: string;
  collectionId: string | null;
  isPublished: boolean;
  originDetails?: {
    fragranceName?: string;
    momentText?: string;
    musicName?: string;
    musicLink?: string;
    photoSourceNote?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface PaletteCardProps {
  palette: SerializedPalette;
}

export default function PaletteCard({ palette }: PaletteCardProps) {
  const getOriginColor = (origin: SerializedPalette['origin']) => {
    switch (origin) {
      case 'Photo': return { bg: '#A5B4C7', text: '#2C3A4D' }; // slate blue
      case 'Music': return { bg: '#E6B95C', text: '#5C4716' }; // ochre/amber
      case 'Fragrance': return { bg: '#E2B6B3', text: '#5C3835' }; // dusty rose/pink
      case 'Moment': return { bg: '#B0C4B1', text: '#3E503F' }; // muted green/sage
      default: return { bg: '#EAE5D9', text: '#4A463B' }; // warm sand fallback
    }
  };

  const originStyles = getOriginColor(palette.origin);

  // Narrative fallback logic: prefer narrativeExcerpt, fall back to originDetails
  const displayExcerpt = (() => {
    if (palette.narrativeExcerpt?.trim()) return palette.narrativeExcerpt;
    const od = palette.originDetails;
    if (!od) return null;
    switch (palette.origin) {
      case 'Moment': return od.momentText?.trim() || null;
      case 'Fragrance': return od.fragranceName?.trim() || null;
      case 'Music': return od.musicName?.trim() || null;
      case 'Photo': return od.photoSourceNote?.trim() || null;
      default: return null;
    }
  })();

  return (
    <Link href={`/palette/${palette._id}`} className="block h-full">
      <motion.div
        whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white border border-black/5 rounded-2xl overflow-hidden flex flex-col h-full"
      >
        {/* Color Strip */}
        <div className="flex w-full h-20">
          {palette.colors.map((color, index) => (
            <div key={index} style={{ backgroundColor: color, flex: 1 }} />
          ))}
        </div>

        {/* Info Area */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-3 gap-2">
            <h3 className="font-display font-bold text-lg text-black/90 leading-tight">
              {palette.name}
            </h3>
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap"
              style={{ backgroundColor: originStyles.bg, color: originStyles.text }}
            >
              {palette.origin}
            </span>
          </div>

          {displayExcerpt && (
            <p className="font-serif italic text-sm text-black/60 line-clamp-2 mt-auto">
              &ldquo;{displayExcerpt}&rdquo;
            </p>
          )}
        </div>
      </motion.div>
    </Link>
  );
}
