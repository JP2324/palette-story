"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";
import type { SerializedCollection } from "./types";

interface AddToCollectionDialogProps {
  isOpen: boolean;
  paletteId: string;
  onClose: () => void;
  onSuccess: (collectionId: string) => void;
}

export default function AddToCollectionDialog({
  isOpen,
  paletteId,
  onClose,
  onSuccess,
}: AddToCollectionDialogProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [collections, setCollections] = useState<SerializedCollection[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const controller = new AbortController();

    setCollections([]);
    setSelectedCollectionId("");
    setLoadError("");
    setSubmitError("");
    setIsLoading(true);

    const loadCollections = async () => {
      try {
        const response = await fetch("/api/collections", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load collections");
        }

        const data = await response.json();
        setCollections(Array.isArray(data) ? data : []);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to load collections:", error);
        setLoadError("Failed to load collections.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadCollections();

    return () => {
      controller.abort();
    };
  }, [isOpen]);

  const handleAdd = async () => {
    if (!selectedCollectionId || isSubmitting) {
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/palettes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: paletteId,
          addToCollectionId: selectedCollectionId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add palette to collection");
      }

      onSuccess(selectedCollectionId);
      onClose();
    } catch (error) {
      console.error("Failed to add palette to collection:", error);
      setSubmitError("Failed to add to collection. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isMounted) {
    return null;
  }

  const shouldShowAddButton = !isLoading && !loadError && collections.length > 0;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="fixed inset-0 bg-black/40 z-[60] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            key="dialog"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display font-bold text-xl text-black/90">Add to Collection</h2>
                <p className="text-xs text-black/45 mt-1">Choose a collection for this palette.</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-black/40 hover:text-black/70 transition-colors p-1 -mr-1 -mt-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 flex-1 overflow-y-auto">
              {isLoading && (
                <p className="text-xs text-black/40 py-4">Loading collections…</p>
              )}

              {loadError && (
                <p className="text-xs text-red-500 py-4">{loadError}</p>
              )}

              {!isLoading && !loadError && collections.length === 0 && (
                <p className="text-xs text-black/40 py-4">You have no collections yet.</p>
              )}

              {!isLoading && !loadError && collections.length > 0 && (
                <div className="flex flex-col gap-2 max-h-[240px] overflow-y-auto pr-1 -mr-1">
                  {collections.map((collection) => {
                    const isSelected = selectedCollectionId === collection._id;

                    return (
                      <button
                        key={collection._id}
                        type="button"
                        onClick={() => {
                          setSelectedCollectionId(collection._id);
                          setSubmitError("");
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                          isSelected
                            ? "border-[#111111] bg-black/[0.02]"
                            : "border-[#E0DCD4] hover:border-black/20"
                        }`}
                      >
                        <span className="text-sm font-medium text-black/70 truncate flex-1">
                          {collection.name}
                        </span>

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
              )}

              {submitError && (
                <p className="text-xs text-red-500 mt-3">{submitError}</p>
              )}
            </div>

            <div className="px-6 py-5 border-t border-[#EAE5D9] flex items-center justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-sm font-medium text-black/60 border border-[#E0DCD4] hover:border-black/30 transition-colors"
              >
                Cancel
              </button>
              {shouldShowAddButton && (
                <motion.button
                  type="button"
                  onClick={handleAdd}
                  disabled={!selectedCollectionId || isSubmitting}
                  whileHover={selectedCollectionId && !isSubmitting ? { scale: 1.01 } : {}}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="px-5 py-2.5 rounded-full text-sm font-medium bg-[#111111] text-white hover:bg-black/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Adding…" : "Add"}
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
