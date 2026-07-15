"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Copy, ExternalLink, X } from "lucide-react";
import type { SerializedPalette } from "./types";
import {
  getNarrativeStyleLabel,
  getOriginColor,
  getSavedNarrative,
} from "@/lib/palettes/presentation";

interface PaletteDetailViewProps {
  palette: SerializedPalette;
  backLabel: string;
  onBack: () => void;
}

interface PhotoLightboxOverlayProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

function PhotoLightboxOverlay({
  imageUrl,
  isOpen,
  onClose,
}: PhotoLightboxOverlayProps) {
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

export default function PaletteDetailView({
  palette,
  backLabel,
  onBack,
}: PaletteDetailViewProps) {
  const [isPhotoLightboxOpen, setIsPhotoLightboxOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");
  const originStyles = getOriginColor(palette.origin);
  const sharePath = `/palette/${palette._id}/share`;
  const photoUrl = palette.photoOrigin?.url?.trim() ?? "";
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
  const musicHref = /^https?:\/\//i.test(musicLink) ? musicLink : "";
  const narrative = getSavedNarrative(palette);
  const narrativeStyleLabel = getNarrativeStyleLabel(palette.narrativeStyle);

  useEffect(() => {
    if (copyStatus === "idle") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setCopyStatus("idle");
    }, 2200);

    return () => window.clearTimeout(timeoutId);
  }, [copyStatus]);

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") {
      return;
    }

    const shareUrl = `${window.location.origin}${sharePath}`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = shareUrl;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "absolute";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }

      setCopyStatus("copied");
    } catch (error) {
      console.error("Failed to copy share link:", error);
      setCopyStatus("error");
    }
  };

  const renderOriginSection = () => {
    switch (palette.origin) {
      case "Photo":
        if (!photoUrl && !photoCaption && !photoDescription) {
          return null;
        }

        return (
          <section className="rounded-[28px] border border-black/5 bg-white px-6 py-6 md:px-8 md:py-8">
            <h3 className="font-display font-medium text-2xl text-black/90">Origin</h3>

            <div className="mt-5 flex flex-col gap-4">
              {photoUrl && (
                <motion.button
                  type="button"
                  onClick={() => setIsPhotoLightboxOpen(true)}
                  whileHover={{ scale: 1.01 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="overflow-hidden rounded-[24px] border border-black/5 bg-[#F4F4F2] text-left shadow-sm"
                >
                  <img
                    src={photoUrl}
                    alt={palette.name}
                    className="h-[240px] w-full object-cover md:h-[320px]"
                  />
                </motion.button>
              )}

              {photoCaption && (
                <p className="text-sm text-black/55">{photoCaption}</p>
              )}

              {photoDescription && (
                <p className="font-serif text-lg italic leading-8 text-black/70">
                  {photoDescription}
                </p>
              )}
            </div>
          </section>
        );

      case "Music":
        if (!musicName && !musicLink && !musicNote) {
          return null;
        }

        return (
          <section className="rounded-[28px] border border-black/5 bg-white px-6 py-6 md:px-8 md:py-8">
            <h3 className="font-display font-medium text-2xl text-black/90">Origin</h3>

            <div className="mt-5 flex flex-col gap-4">
              {(musicName || musicLink) && (
                <div className="grid gap-4 md:grid-cols-2">
                  {musicName && (
                    <div className="rounded-2xl border border-black/5 bg-[#F4F4F2] px-5 py-4">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">
                        Track
                      </span>
                      <p className="mt-2 text-base text-black/75">{musicName}</p>
                    </div>
                  )}

                  {musicLink && (
                    <div className="rounded-2xl border border-black/5 bg-[#F4F4F2] px-5 py-4">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">
                        Link
                      </span>
                      {musicHref ? (
                        <a
                          href={musicHref}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-black/70 transition-colors hover:text-black"
                        >
                          Listen
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <p className="mt-2 break-all text-sm text-black/70">{musicLink}</p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {musicNote && (
                <p className="font-serif text-lg italic leading-8 text-black/70">
                  {musicNote}
                </p>
              )}
            </div>
          </section>
        );

      case "Fragrance":
        if (!fragranceName && !fragranceDescription) {
          return null;
        }

        return (
          <section className="rounded-[28px] border border-black/5 bg-white px-6 py-6 md:px-8 md:py-8">
            <h3 className="font-display font-medium text-2xl text-black/90">Origin</h3>
            <div className="mt-5 rounded-2xl border border-black/5 bg-[#F4F4F2] px-5 py-5">
              {fragranceName && (
                <p className="font-display font-medium text-2xl text-black/85">
                  {fragranceName}
                </p>
              )}
              {fragranceDescription && (
                <p className={`font-serif text-lg italic leading-8 text-black/70 ${fragranceName ? "mt-3" : ""}`}>
                  {fragranceDescription}
                </p>
              )}
            </div>
          </section>
        );

      case "Moment":
        if (!momentText) {
          return null;
        }

        return (
          <section className="rounded-[28px] border border-black/5 bg-white px-6 py-6 md:px-8 md:py-8">
            <h3 className="font-display font-medium text-2xl text-black/90">Origin</h3>
            <div className="mt-5 rounded-2xl border border-black/5 bg-[#F4F4F2] px-5 py-5">
              <p className="font-serif text-lg italic leading-8 text-black/70">
                &ldquo;{momentText}&rdquo;
              </p>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-8 max-w-[980px] mx-auto w-full px-4 md:px-8">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 text-sm font-medium text-black/50 hover:text-black/80 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {backLabel}
          </button>

          <div className="overflow-hidden rounded-[32px] border border-black/5 bg-white shadow-sm">
            <div className="flex h-24 w-full md:h-32">
              {palette.colors.map((color, index) => (
                <div key={index} style={{ backgroundColor: color, flex: 1 }} />
              ))}
            </div>

            <div className="px-6 py-6 md:px-8 md:py-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-black/90">
                  {palette.name}
                </h1>

                <span
                  className="inline-flex w-fit items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: originStyles.bg, color: originStyles.text }}
                >
                  {palette.origin}
                </span>
              </div>
            </div>
          </div>
        </div>

        {renderOriginSection()}

        {narrative && (
          <section className="rounded-[28px] border border-black/5 bg-white px-6 py-6 md:px-8 md:py-8">
            <h3 className="font-display font-medium text-2xl text-black/90">Narrative</h3>
            {narrativeStyleLabel && (
              <span className="mt-5 inline-flex w-fit items-center rounded-full bg-black/[0.04] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black/55">
                {narrativeStyleLabel}
              </span>
            )}
            <p className={`font-serif text-xl italic leading-9 text-black/70 ${narrativeStyleLabel ? "mt-4" : "mt-5"}`}>
              {narrative}
            </p>
          </section>
        )}

        <section className="rounded-[28px] border border-dashed border-black/10 bg-white/80 px-6 py-6 md:px-8 md:py-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-display font-medium text-2xl text-black/90">Export Card</h3>
              <p className="mt-2 text-sm text-black/45">
                Open the share card in a new tab or quickly copy its local link.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
              <a
                href={sharePath}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm font-medium text-black/75 transition hover:border-black/20 hover:text-black"
              >
                Open Link
                <ExternalLink className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-black/75 transition hover:border-black/20 hover:text-black"
              >
                {copyStatus === "copied" ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : copyStatus === "error" ? (
                  <>
                    <Copy className="h-4 w-4" />
                    Retry
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>

              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center rounded-full border border-black/10 bg-black/[0.03] px-5 py-2.5 text-sm font-medium text-black/35 cursor-not-allowed"
              >
                Export Card
              </button>
            </div>
          </div>
        </section>
      </div>

      <PhotoLightboxOverlay
        imageUrl={photoUrl}
        isOpen={isPhotoLightboxOpen}
        onClose={() => setIsPhotoLightboxOpen(false)}
      />
    </>
  );
}
