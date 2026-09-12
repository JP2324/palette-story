"use client";

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MoreHorizontal } from 'lucide-react';
import type { SerializedCollection } from './types';

interface CollectionCardProps {
  collection: SerializedCollection;
  onClick: () => void;
  isMenuOpen: boolean;
  onToggleMenu: (collectionId: string) => void;
  onCloseMenu: (collectionId: string) => void;
  onRequestDelete: (collectionId: string) => void;
  onRequestEmpty: (collectionId: string) => void;
  isMenuDisabled: boolean;
}

export default function CollectionCard({
  collection,
  onClick,
  isMenuOpen,
  onToggleMenu,
  onCloseMenu,
  onRequestDelete,
  onRequestEmpty,
  isMenuDisabled,
}: CollectionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const paletteCount = collection.paletteIds.length;
  const subtitle = paletteCount === 0
    ? "No palettes yet"
    : `${paletteCount} palette${paletteCount === 1 ? "" : "s"}`;

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (!cardRef.current?.contains(event.target as Node)) {
        onCloseMenu(collection._id);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [collection._id, isMenuOpen, onCloseMenu]);

  return (
    <div ref={cardRef} className="relative h-full">
      <motion.button
        type="button"
        onClick={onClick}
        whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="bg-white border border-black/5 rounded-2xl p-5 flex flex-col justify-center cursor-pointer h-full text-left w-full"
      >
        <h3 className="font-display font-medium text-lg text-black/90 mb-1 leading-tight pr-8">
          {collection.name}
        </h3>
        <p className="text-xs font-medium text-black/50 mb-4">
          {subtitle}
        </p>
        <div className="flex gap-1">
          {collection.previewColors.slice(0, 3).map((color, idx) => (
            <div
              key={idx}
              className="w-5 h-5 rounded-full border border-black/10"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </motion.button>

      <button
        type="button"
        aria-label="Open collection actions"
        aria-expanded={isMenuOpen}
        onClick={(e) => {
          e.stopPropagation();
          onToggleMenu(collection._id);
        }}
        disabled={isMenuDisabled}
        className="absolute top-3 right-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-black/60 shadow-sm ring-1 ring-black/5 backdrop-blur-sm transition hover:text-black disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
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
            className="absolute top-11 right-3 z-30 w-44 rounded-2xl border border-white/10 bg-[#111111] p-1.5 shadow-sm"
          >
            <div className="space-y-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseMenu(collection._id);
                  onRequestEmpty(collection._id);
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                Empty Collection
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseMenu(collection._id);
                  onRequestDelete(collection._id);
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-[#E2B6B3] transition hover:bg-white/5 hover:text-white"
              >
                Delete Collection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
