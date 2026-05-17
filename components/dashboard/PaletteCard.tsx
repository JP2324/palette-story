"use client";

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal } from 'lucide-react';
import AddToCollectionDialog from './AddToCollectionDialog';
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
  onAddToCollectionSuccess: (palette: SerializedPalette, collectionId: string) => void;
  onOpenPalette?: (palette: SerializedPalette) => void;
}

function getSavedNarrative(palette: SerializedPalette) {
  if (palette.narrativeStyle === 'cinematic' && palette.narrativeCinematic?.trim()) {
    return palette.narrativeCinematic.trim();
  }

  if (palette.narrativeStyle === 'sparse' && palette.narrativeSparse?.trim()) {
    return palette.narrativeSparse.trim();
  }

  if (palette.narrativeStyle === 'poetic' && palette.narrativePoetic?.trim()) {
    return palette.narrativePoetic.trim();
  }

  return (
    palette.narrativeCinematic?.trim() ||
    palette.narrativeSparse?.trim() ||
    palette.narrativePoetic?.trim() ||
    palette.narrativeExcerpt?.trim() ||
    null
  );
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
  onAddToCollectionSuccess,
  onOpenPalette,
}: PaletteCardProps) {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const renameErrorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRenameSubmittingRef = useRef(false);
  const cancelRenameRef = useRef(false);
  const isMenuOpen = openMenuCardId === cardId;
  const [displayName, setDisplayName] = useState(palette.name);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(palette.name);
  const [isRenameSubmitting, setIsRenameSubmitting] = useState(false);
  const [renameError, setRenameError] = useState("");
  const [isAddToCollectionOpen, setIsAddToCollectionOpen] = useState(false);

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

  const displayExcerpt = (() => {
    const savedNarrative = getSavedNarrative(palette);
    if (savedNarrative) return savedNarrative;
    const od = palette.originDetails;
    if (!od) return null;
    switch (palette.origin) {
      case 'Moment': return od.momentText?.trim() || null;
      case 'Fragrance': return od.fragranceDescription?.trim() || od.fragranceName?.trim() || null;
      case 'Music': return od.musicNote?.trim() || od.musicName?.trim() || null;
      case 'Photo': return palette.photoOrigin?.description?.trim() || od.photoSourceNote?.trim() || null;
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

  useEffect(() => {
    setDisplayName(palette.name);
    setRenameValue(palette.name);
    setIsRenaming(false);
  }, [palette._id, palette.name]);

  useEffect(() => {
    if (!isRenaming) {
      return;
    }

    renameInputRef.current?.focus();
    renameInputRef.current?.select();
  }, [isRenaming]);

  useEffect(() => {
    return () => {
      if (renameErrorTimeoutRef.current) {
        clearTimeout(renameErrorTimeoutRef.current);
      }
    };
  }, []);

  const handleCardInteraction = () => {
    if (errorMessage) {
      onPaletteInteraction(palette._id);
    }
  };

  const handleMenuToggle = () => {
    handleCardInteraction();
    onTogglePaletteMenu(cardId);
  };

  const handleOpenPalette = () => {
    handleCardInteraction();
    onOpenPalette?.(palette);
  };

  const showRenameError = () => {
    if (renameErrorTimeoutRef.current) {
      clearTimeout(renameErrorTimeoutRef.current);
    }

    setRenameError("Rename failed. Try again.");
    renameErrorTimeoutRef.current = setTimeout(() => {
      setRenameError("");
      renameErrorTimeoutRef.current = null;
    }, 4000);
  };

  const startRename = () => {
    setRenameError("");
    setRenameValue(displayName);
    setIsRenaming(true);
  };

  const cancelRename = () => {
    cancelRenameRef.current = true;
    setRenameValue(displayName);
    setIsRenaming(false);
  };

  const submitRename = async () => {
    if (isRenameSubmittingRef.current) {
      return;
    }

    const trimmedName = renameValue.trim();

    if (!trimmedName || trimmedName === displayName) {
      setRenameValue(displayName);
      setIsRenaming(false);
      return;
    }

    isRenameSubmittingRef.current = true;
    setIsRenameSubmitting(true);
    setRenameError("");

    try {
      const response = await fetch("/api/palettes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: palette._id,
          name: trimmedName,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to rename palette");
      }

      const data = await response.json();
      const nextName = typeof data.name === "string" ? data.name : trimmedName;

      setDisplayName(nextName);
      setRenameValue(nextName);
      setIsRenaming(false);
    } catch (error) {
      console.error("Failed to rename palette:", error);
      setRenameValue(displayName);
      setIsRenaming(false);
      showRenameError();
    } finally {
      isRenameSubmittingRef.current = false;
      setIsRenameSubmitting(false);
    }
  };

  const handleRenameBlur = () => {
    if (cancelRenameRef.current) {
      cancelRenameRef.current = false;
      return;
    }

    submitRename();
  };

  const titleClassName = "font-display font-bold text-lg text-black/90 leading-tight";
  const cardContent = (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 8px 24px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`bg-white border border-black/5 rounded-2xl overflow-hidden flex flex-col h-full ${
        onOpenPalette && !isRenaming ? "cursor-pointer" : ""
      }`}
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
          <div className="min-w-0 flex-1">
            {isRenaming ? (
              <input
                ref={renameInputRef}
                type="text"
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                onFocus={(event) => event.currentTarget.select()}
                onBlur={handleRenameBlur}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    submitRename();
                  }

                  if (event.key === "Escape") {
                    event.preventDefault();
                    cancelRename();
                  }
                }}
                disabled={isRenameSubmitting}
                className={`w-full bg-transparent outline-none ${titleClassName} ${
                  isRenameSubmitting ? "opacity-50" : ""
                }`}
              />
            ) : (
              <h3 className={titleClassName}>
                {displayName}
              </h3>
            )}
            {renameError && (
              <p className="text-xs text-red-500 mt-1">Rename failed. Try again.</p>
            )}
          </div>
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
  );

  return (
    <div
      ref={cardRef}
      className="relative h-full"
      onMouseDownCapture={handleCardInteraction}
    >
      {isRenaming || !onOpenPalette ? (
        <div className="block h-full">{cardContent}</div>
      ) : (
        <button
          type="button"
          onClick={handleOpenPalette}
          className="block h-full w-full rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-black/15 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F9F7]"
        >
          {cardContent}
        </button>
      )}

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
                  onClosePaletteMenu(cardId);
                  startRename();
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                Rename
              </button>
              <button
                type="button"
                onClick={() => {
                  onClosePaletteMenu(cardId);
                  setIsAddToCollectionOpen(true);
                }}
                className="flex w-full items-center justify-start rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                Add to collection
              </button>
              <button
                type="button"
                onClick={() => {
                  onClosePaletteMenu(cardId);
                  router.push(`/palette/${palette._id}`);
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

      <AddToCollectionDialog
        isOpen={isAddToCollectionOpen}
        paletteId={palette._id}
        onClose={() => setIsAddToCollectionOpen(false)}
        onSuccess={(collectionId) => onAddToCollectionSuccess(palette, collectionId)}
      />
    </div>
  );
}
