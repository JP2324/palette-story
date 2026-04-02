"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import { SerializedPalette } from "./PaletteCard";

interface NewCollectionDialogProps {
  palettes: SerializedPalette[];
  onClose: () => void;
  onSuccess: () => void;
}

export default function NewCollectionDialog({ palettes, onClose, onSuccess }: NewCollectionDialogProps) {
  const [name, setName] = useState("");
  const [selectedPaletteIds, setSelectedPaletteIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const togglePalette = (id: string) => {
    setSelectedPaletteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          paletteIds: Array.from(selectedPaletteIds),
        }),
      });

      if (res.status === 201) {
        onSuccess();
      } else {
        const data = await res.json();
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {/* Overlay */}
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Dialog */}
        <motion.div
          key="dialog"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] max-h-[85vh] flex flex-col overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-xl text-black/90">New Collection</h2>
              <p className="text-xs text-black/45 mt-1">Give your collection a name.</p>
            </div>
            <button
              onClick={onClose}
              className="text-black/40 hover:text-black/70 transition-colors p-1 -mr-1 -mt-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="px-6 flex-1 overflow-y-auto">
            {/* Name input */}
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="The Novel. Brand Exploration. Chapter 3."
              className="w-full border border-[#E0DCD4] rounded-xl px-4 py-3 text-sm font-medium text-black/80 bg-white placeholder:text-black/30 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/10 transition-colors mb-5"
            />

            {/* Palettes selection */}
            {palettes.length > 0 && (
              <>
                <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-3">
                  Add Palettes
                </span>

                <div className="flex flex-col gap-2 max-h-[240px] overflow-y-auto pr-1 -mr-1">
                  {palettes.map((palette) => {
                    const isSelected = selectedPaletteIds.has(palette._id);
                    return (
                      <button
                        key={palette._id}
                        type="button"
                        onClick={() => togglePalette(palette._id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                          isSelected
                            ? "border-[#111111] bg-black/[0.02]"
                            : "border-[#E0DCD4] hover:border-black/20"
                        }`}
                      >
                        {/* Color swatch strip */}
                        <div className="flex w-[80px] h-[28px] rounded-md overflow-hidden shrink-0 border border-black/5">
                          {palette.colors.map((color, idx) => (
                            <div key={idx} style={{ backgroundColor: color, flex: 1 }} />
                          ))}
                        </div>

                        {/* Palette name */}
                        <span className="text-sm font-medium text-black/70 truncate flex-1">
                          {palette.name}
                        </span>

                        {/* Checkbox */}
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "bg-[#111111] border-[#111111]"
                              : "border-black/20 bg-transparent"
                          }`}
                        >
                          {isSelected && (
                            <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                              <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-5 border-t border-[#EAE5D9] flex items-center justify-end gap-3 mt-2">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-sm font-medium text-black/60 border border-[#E0DCD4] hover:border-black/30 transition-colors"
            >
              Cancel
            </button>
            <motion.button
              onClick={handleCreate}
              disabled={!name.trim() || isSubmitting}
              whileHover={name.trim() && !isSubmitting ? { scale: 1.01 } : {}}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#111111] text-white hover:bg-black/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Creating..." : "Create Collection"}
            </motion.button>
          </div>

          {error && (
            <p className="text-xs text-red-500 text-center pb-4 px-6">{error}</p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
