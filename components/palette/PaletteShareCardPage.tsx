"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, ExternalLink } from "lucide-react";
import type { SerializedPalette } from "@/components/dashboard/types";
import {
  getNarrativeStyleLabel,
  getOriginColor,
  getSavedNarrative,
} from "@/lib/palettes/presentation";

type PaletteShareCardPageProps = {
  palette: SerializedPalette;
};

// ---------------------------------------------------------------------------
// Colour helpers
// ---------------------------------------------------------------------------

function hexToRgb(color: string) {
  const normalized = color.replace("#", "");

  if (normalized.length !== 6) {
    return null;
  }

  const red = Number.parseInt(normalized.slice(0, 2), 16);
  const green = Number.parseInt(normalized.slice(2, 4), 16);
  const blue = Number.parseInt(normalized.slice(4, 6), 16);

  if ([red, green, blue].some((value) => Number.isNaN(value))) {
    return null;
  }

  return { red, green, blue };
}

function isLightColor(color: string) {
  const rgb = hexToRgb(color);

  if (!rgb) {
    return false;
  }

  const luminance = (0.299 * rgb.red + 0.587 * rgb.green + 0.114 * rgb.blue) / 255;
  return luminance > 0.72;
}

function getSwatchTextColor(color: string) {
  return isLightColor(color) ? "rgba(17,17,17,0.82)" : "rgba(255,255,255,0.94)";
}

function getSwatchAccentColor(color: string) {
  return isLightColor(color) ? "rgba(17,17,17,0.42)" : "rgba(255,255,255,0.60)";
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

function formatPaletteDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getOriginSummary(palette: SerializedPalette) {
  const photoCaption = palette.photoOrigin?.caption?.trim() ?? "";
  const photoDescription =
    palette.photoOrigin?.description?.trim() ||
    palette.originDetails?.photoSourceNote?.trim() ||
    "";
  const fragranceName = palette.originDetails?.fragranceName?.trim() ?? "";
  const fragranceDescription = palette.originDetails?.fragranceDescription?.trim() ?? "";
  const momentText = palette.originDetails?.momentText?.trim() ?? "";
  const musicName = palette.originDetails?.musicName?.trim() ?? "";
  const musicLink = palette.originDetails?.musicLink?.trim() ?? "";
  const musicNote = palette.originDetails?.musicNote?.trim() ?? "";

  switch (palette.origin) {
    case "Photo":
      return {
        label: "Origin",
        title: photoCaption || "Captured reference",
        body: photoDescription || "A source image shaped this palette.",
        auxiliary: "",
      };
    case "Music":
      return {
        label: "Track",
        title: musicName || "Music reference",
        body: musicNote || "A song or sound reference shaped this palette.",
        auxiliary: musicLink,
      };
    case "Fragrance":
      return {
        label: "Fragrance",
        title: fragranceName || "Scent reference",
        body: fragranceDescription || "A scent memory shaped this palette.",
        auxiliary: "",
      };
    case "Moment":
      return {
        label: "Moment",
        title: "Remembered scene",
        body: momentText || "A memory shaped this palette.",
        auxiliary: "",
      };
    default:
      return {
        label: "Origin",
        title: "Palette source",
        body: "",
        auxiliary: "",
      };
  }
}

// ---------------------------------------------------------------------------
// Photo Lightbox Overlay
// ---------------------------------------------------------------------------

function PhotoLightboxOverlay({
  imageUrl,
  isOpen,
  onClose,
}: {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isMounted) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && imageUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 px-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Palette origin photo"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="relative"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white/80 transition hover:bg-black hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={imageUrl}
              alt="Palette origin"
              className="max-h-[85vh] max-w-[90vw] rounded-[20px] object-contain shadow-2xl"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function PaletteShareCardPage({ palette }: PaletteShareCardPageProps) {
  const [isPhotoLightboxOpen, setIsPhotoLightboxOpen] = useState(false);

  const hasPhoto =
    palette.origin === "Photo" && Boolean(palette.photoOrigin?.url?.trim());
  const photoUrl = palette.photoOrigin?.url?.trim() ?? "";
  const narrative =
    getSavedNarrative(palette) ||
    "No narrative has been saved for this palette yet.";
  const narrativeStyleLabel = getNarrativeStyleLabel(palette.narrativeStyle);
  const updatedLabel = formatPaletteDate(palette.updatedAt || palette.createdAt);
  const originStyles = getOriginColor(palette.origin);
  const summary = getOriginSummary(palette);
  const musicHref =
    summary.auxiliary && /^https?:\/\//i.test(summary.auxiliary)
      ? summary.auxiliary
      : "";

  // Subtle page tint derived from the palette's first colour
  const firstRgb = hexToRgb(palette.colors[0] || "#F9F9F7");
  const pageTint = firstRgb
    ? `rgba(${firstRgb.red},${firstRgb.green},${firstRgb.blue},0.07)`
    : "transparent";

  return (
    <>
      <main
        className="min-h-screen bg-[#F9F9F7] font-sans text-[#111] selection:bg-[#E6B95C] selection:text-white"
        style={{
          backgroundImage: `radial-gradient(ellipse 80% 50% at 50% 0%, ${pageTint}, transparent)`,
        }}
      >
        {/* ── Branding bar ───────────────────────────────────────────────── */}
        <header className="sticky top-0 z-40 border-b border-black/[0.04] bg-[#F9F9F7]/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[920px] items-center justify-between px-5 py-4 md:px-8">
            <div className="flex items-center gap-2 font-display text-[15px] font-bold tracking-tight text-black/80">
              Palette Story
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6B95C]" />
            </div>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/30">
              Share card
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-[920px] px-5 pb-16 pt-8 md:px-8 md:pb-24 md:pt-12">
          {/* ── Hero colour band ──────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-[28px] border border-black/[0.06] shadow-[0_4px_24px_rgba(0,0,0,0.05)]"
          >
            <div className="flex h-[150px] md:h-[220px]">
              {palette.colors.map((color, index) => (
                <div
                  key={`hero-${color}-${index}`}
                  style={{ backgroundColor: color, flex: 1 }}
                />
              ))}
            </div>
          </motion.section>

          {/* ── Header ────────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 md:mt-10"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="min-w-0">
                <h1 className="font-display text-[2.4rem] font-bold leading-[1.05] tracking-tight text-black/92 md:text-[3.2rem]">
                  {palette.name}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <span
                    className="inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em]"
                    style={{
                      backgroundColor: originStyles.bg,
                      color: originStyles.text,
                    }}
                  >
                    {palette.origin}
                  </span>

                  {narrativeStyleLabel ? (
                    <span className="inline-flex items-center rounded-full bg-black/[0.04] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-black/50">
                      {narrativeStyleLabel}
                    </span>
                  ) : null}

                  <span className="inline-flex items-center rounded-full border border-black/[0.06] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-black/40">
                    {palette.colors.length} tones
                  </span>
                </div>
              </div>

              {updatedLabel && (
                <p className="shrink-0 text-[12px] font-medium text-black/30 md:pt-3">
                  Updated {updatedLabel}
                </p>
              )}
            </div>
          </motion.section>

          {/* ── Divider ───────────────────────────────────────────────── */}
          <div className="mt-10 h-px bg-black/[0.05] md:mt-12" />

          {/* ── Colour composition ────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 md:mt-12"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-black/30">
              Palette tones
            </p>

            <div
              className="mt-5 grid gap-3"
              style={{
                gridTemplateColumns: `repeat(${palette.colors.length}, minmax(0, 1fr))`,
              }}
            >
              {palette.colors.map((color, index) => (
                <motion.div
                  key={`swatch-${color}-${index}`}
                  whileHover={{ y: -3, scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="flex aspect-[3/4] flex-col justify-between rounded-[20px] border border-black/[0.05] p-4 md:aspect-[4/5] md:rounded-[24px] md:p-5"
                  style={{
                    backgroundColor: color,
                    color: getSwatchTextColor(color),
                    boxShadow: isLightColor(color)
                      ? "0 2px 12px rgba(0,0,0,0.06), inset 0 0 0 1px rgba(17,17,17,0.06)"
                      : "0 2px 16px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.10)",
                  }}
                >
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.22em]"
                    style={{ color: getSwatchAccentColor(color) }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-sm font-semibold tracking-[0.06em] md:text-base">
                    {color}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* ── Divider ───────────────────────────────────────────────── */}
          <div className="mt-10 h-px bg-black/[0.05] md:mt-12" />

          {/* ── Origin section ────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 md:mt-12"
          >
            {hasPhoto ? (
              // Photo origin ─────────────────────────────────────────────
              <div className="overflow-hidden rounded-[24px] border border-black/[0.05] bg-white shadow-[0_2px_16px_rgba(0,0,0,0.04)] md:rounded-[28px]">
                <motion.button
                  type="button"
                  onClick={() => setIsPhotoLightboxOpen(true)}
                  whileHover={{ scale: 1.003 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="relative block w-full cursor-pointer overflow-hidden text-left"
                >
                  <img
                    src={photoUrl}
                    alt={palette.name}
                    className="h-[260px] w-full object-cover transition-transform duration-500 hover:scale-[1.02] md:h-[400px]"
                  />

                  <div className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-black/50 px-3.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition-all hover:bg-black/70">
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      <line x1="11" y1="8" x2="11" y2="14" />
                      <line x1="8" y1="11" x2="14" y2="11" />
                    </svg>
                    View full
                  </div>
                </motion.button>

                <div className="px-7 py-6 md:px-9 md:py-7">
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-black/30">
                    Photo origin
                  </p>
                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-black/85 md:text-2xl">
                    {summary.title}
                  </h2>
                  {summary.body ? (
                    <p className="mt-3 font-serif text-[1.02rem] italic leading-7 text-black/60">
                      {summary.body}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              // Non-photo origins ─────────────────────────────────────────
              <div className="rounded-[24px] border border-black/[0.05] bg-white px-7 py-7 shadow-[0_2px_16px_rgba(0,0,0,0.04)] md:rounded-[28px] md:px-9 md:py-9">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-black/30">
                  {summary.label}
                </p>
                <h2 className="mt-4 font-display text-[1.5rem] font-semibold tracking-tight text-black/88 md:text-2xl">
                  {summary.title}
                </h2>
                {summary.body ? (
                  <p className="mt-4 font-serif text-[1.05rem] italic leading-8 text-black/62">
                    {summary.body}
                  </p>
                ) : null}
                {musicHref ? (
                  <a
                    href={musicHref}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-2 rounded-full border border-black/8 bg-black/[0.02] px-4 py-2 text-[13px] font-medium text-black/60 transition hover:border-black/15 hover:text-black"
                  >
                    Listen
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : summary.auxiliary ? (
                  <p className="mt-4 break-all text-sm font-medium text-black/45">
                    {summary.auxiliary}
                  </p>
                ) : null}
              </div>
            )}
          </motion.section>

          {/* ── Divider ───────────────────────────────────────────────── */}
          <div className="mt-10 h-px bg-black/[0.05] md:mt-12" />

          {/* ── Narrative ─────────────────────────────────────────────── */}
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 rounded-[24px] border border-black/[0.05] bg-white px-7 py-7 shadow-[0_2px_16px_rgba(0,0,0,0.04)] md:mt-12 md:rounded-[28px] md:px-9 md:py-9"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-[1.5rem] font-semibold tracking-tight text-black/88 md:text-2xl">
                Narrative
              </h2>
              {narrativeStyleLabel ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-black/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-black/45">
                  {narrativeStyleLabel}
                </span>
              ) : null}
            </div>

            <p className="mt-6 font-serif text-[1.1rem] italic leading-[1.85] text-black/65 md:text-xl md:leading-9">
              {narrative}
            </p>
          </motion.section>

          {/* ── Footer ────────────────────────────────────────────────── */}
          <footer className="mt-16 flex items-center justify-center gap-2 text-[13px] font-medium text-black/20 md:mt-20">
            <span className="font-display tracking-tight">Palette Story</span>
            <span className="h-1 w-1 rounded-full bg-[#E6B95C]" />
          </footer>
        </div>
      </main>

      {/* ── Lightbox ──────────────────────────────────────────────────── */}
      {hasPhoto && (
        <PhotoLightboxOverlay
          imageUrl={photoUrl}
          isOpen={isPhotoLightboxOpen}
          onClose={() => setIsPhotoLightboxOpen(false)}
        />
      )}
    </>
  );
}
