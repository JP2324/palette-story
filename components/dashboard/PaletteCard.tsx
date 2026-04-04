"use client";

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { MoreHorizontal } from 'lucide-react';
import type { SerializedPalette } from './types';

interface PaletteCardProps {
  palette: SerializedPalette;
  cardId: string;
  openMenuCardId: string | null;
  onTogglePaletteMenu: (cardId: string) => void;
  onClosePaletteMenu: (cardId: string) => void;
  onRequestDeletePalette: (paletteId: string) => void;
  isMenuDisabled: boolean;
  errorMessage?: string;
  onPaletteInteraction: (paletteId: string) => void;
}

export default function PaletteCard({
  palette,
  cardId,
  openMenuCardId,
  onTogglePaletteMenu,
  onClosePaletteMenu,
  onRequestDeletePalette,
  isMenuDisabled,
  errorMessage,
  onPaletteInteraction,
}: PaletteCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isMenuOpen = openMenuCardId === cardId;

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

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) {
        onClosePaletteMenu(cardId);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [cardId, isMenuOpen, onClosePaletteMenu]);

  const handleCardInteraction = () => {
    if (errorMessage) {
      onPaletteInteraction(palette._id);
    }
  };

  const handleMenuToggle = () => {
    handleCardInteraction();
    onTogglePaletteMenu(cardId);
  };

  return (
    <div
      ref={cardRef}
      className="relative h-full"
      onMouseDownCapture={handleCardInteraction}
    >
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
            <div className="flex justify-between items-start mb-3 gap-2 pr-10">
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

      <button
        type="button"
        aria-label="Open palette actions"
        aria-expanded={isMenuOpen}
        onClick={handleMenuToggle}
        disabled={isMenuDisabled}
        className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black/60 shadow-sm ring-1 ring-black/5 backdrop-blur-sm transition hover:text-black disabled:cursor-not-allowed disabled:opacity-70"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute top-12 right-3 z-30 w-40 rounded-2xl border border-white/10 bg-[#111111] p-1.5 shadow-sm"
          >
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  console.log("Edit palette", palette._id);
                  onClosePaletteMenu(cardId);
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  onClosePaletteMenu(cardId);
                  onRequestDeletePalette(palette._id);
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-[#E2B6B3] transition hover:bg-white/5 hover:text-white"
              >
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {errorMessage && (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 rounded-xl border border-red-200 bg-red-50/95 px-3 py-2 text-xs font-medium text-red-700 shadow-sm">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
