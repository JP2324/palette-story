"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, FolderX } from 'lucide-react';
import Sidebar, { ActiveView as SidebarActiveView } from '@/components/dashboard/Sidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import RecentPalettes from '@/components/dashboard/RecentPalettes';
import PaletteGrid from '@/components/dashboard/PaletteGrid';
import CollectionsRow from '@/components/dashboard/CollectionsRow';
import ExploreView from '@/components/dashboard/ExploreView';
import EmptyState from '@/components/dashboard/EmptyState';
import CreatePaletteView from '@/components/dashboard/CreatePaletteView';
import CollectionDetailView from '@/components/dashboard/CollectionDetailView';
import PaletteDetailView from '@/components/dashboard/PaletteDetailView';
import type { SerializedPalette, SerializedCollection } from '@/components/dashboard/types';

type PaletteDetailReturnView = "dashboard" | "library" | "collection-detail";
type DashboardView = SidebarActiveView | "collection-detail" | "palette-detail";
const DELETE_ERROR_MESSAGE = "Failed to delete. Please try again later.";
const DELETE_OVERLAY_EXIT_MS = 150;

type CollectionActionType = "delete" | "empty";
type PendingCollectionAction = {
  collectionId: string;
  action: CollectionActionType;
};

type CollectionActionOverlayProps = {
  isOpen: boolean;
  actionType: CollectionActionType | null;
  isProcessing: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

function CollectionActionOverlay({
  isOpen,
  actionType,
  isProcessing,
  onCancel,
  onConfirm,
}: CollectionActionOverlayProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") {
      return;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;

    const getFocusableButtons = () =>
      [cancelButtonRef.current, confirmButtonRef.current].filter(
        (button): button is HTMLButtonElement => button !== null
      );

    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }

      const focusableButtons = getFocusableButtons();
      if (focusableButtons.length === 0) {
        return;
      }

      const currentIndex = focusableButtons.indexOf(document.activeElement as HTMLButtonElement);
      event.preventDefault();

      const nextIndex = event.shiftKey
        ? currentIndex <= 0
          ? focusableButtons.length - 1
          : currentIndex - 1
        : currentIndex === -1 || currentIndex === focusableButtons.length - 1
          ? 0
          : currentIndex + 1;

      focusableButtons[nextIndex].focus();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [isOpen]);

  if (typeof document === "undefined") {
    return null;
  }

  const isDelete = actionType === "delete";
  const title = isDelete ? "Delete collection?" : "Empty collection?";
  const description = isDelete
    ? "This will permanently delete this collection. Your palettes won\u2019t be affected."
    : "This will remove all palettes from this collection. The palettes themselves won\u2019t be deleted.";
  const confirmLabel = isDelete ? "Delete" : "Empty";
  const processingLabel = isDelete ? "Deleting\u2026" : "Emptying\u2026";
  const IconComponent = isDelete ? Trash2 : FolderX;

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="collection-action-title"
            aria-describedby="collection-action-description"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="w-full max-w-[320px] rounded-2xl border border-white/10 bg-[#111111] p-6 text-center shadow-sm"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
              <IconComponent className="h-7 w-7 text-[#E2B6B3]" />
            </div>

            <h2
              id="collection-action-title"
              className="font-display font-bold text-2xl text-white"
            >
              {title}
            </h2>
            <p
              id="collection-action-description"
              className="mt-2 text-sm text-white/50"
            >
              {description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                ref={cancelButtonRef}
                type="button"
                onClick={onCancel}
                disabled={isProcessing}
                className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                ref={confirmButtonRef}
                type="button"
                onClick={onConfirm}
                disabled={isProcessing}
                className="rounded-full bg-[#E2B6B3] px-4 py-2.5 text-sm font-medium text-[#5C3835] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isProcessing ? processingLabel : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

type DeletePaletteOverlayProps = {
  isOpen: boolean;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

function DeletePaletteOverlay({
  isOpen,
  isDeleting,
  onCancel,
  onConfirm,
}: DeletePaletteOverlayProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") {
      return;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;

    const getFocusableButtons = () =>
      [cancelButtonRef.current, deleteButtonRef.current].filter(
        (button): button is HTMLButtonElement => button !== null
      );

    document.body.style.overflow = "hidden";
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }

      const focusableButtons = getFocusableButtons();
      if (focusableButtons.length === 0) {
        return;
      }

      const currentIndex = focusableButtons.indexOf(document.activeElement as HTMLButtonElement);
      event.preventDefault();

      const nextIndex = event.shiftKey
        ? currentIndex <= 0
          ? focusableButtons.length - 1
          : currentIndex - 1
        : currentIndex === -1 || currentIndex === focusableButtons.length - 1
          ? 0
          : currentIndex + 1;

      focusableButtons[nextIndex].focus();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [isOpen]);

  if (typeof document === "undefined") {
    return null;
  }

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 px-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-palette-title"
            aria-describedby="delete-palette-description"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="w-full max-w-[320px] rounded-2xl border border-white/10 bg-[#111111] p-6 text-center shadow-sm"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/5">
              <Trash2 className="h-7 w-7 text-[#E2B6B3]" />
            </div>

            <h2
              id="delete-palette-title"
              className="font-display font-bold text-2xl text-white"
            >
              Delete palette?
            </h2>
            <p
              id="delete-palette-description"
              className="mt-2 text-sm text-white/50"
            >
              This can&apos;t be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                ref={cancelButtonRef}
                type="button"
                onClick={onCancel}
                disabled={isDeleting}
                className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                ref={deleteButtonRef}
                type="button"
                onClick={onConfirm}
                disabled={isDeleting}
                className="rounded-full bg-[#E2B6B3] px-4 py-2.5 text-sm font-medium text-[#5C3835] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isDeleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function buildCollectionsAfterPaletteDelete(
  currentCollections: SerializedCollection[],
  remainingPalettes: SerializedPalette[],
  deletedPaletteId: string
) {
  const previewColorByPaletteId = new Map(
    remainingPalettes.map((palette) => [palette._id, palette.colors[0]])
  );

  return currentCollections.map((collection) => {
    if (!collection.paletteIds.includes(deletedPaletteId)) {
      return collection;
    }

    const nextPaletteIds = collection.paletteIds.filter((paletteId) => paletteId !== deletedPaletteId);
    const previewColors = nextPaletteIds
      .slice(0, 3)
      .map((paletteId) => previewColorByPaletteId.get(paletteId))
      .filter((color): color is string => typeof color === "string");

    return {
      ...collection,
      paletteIds: nextPaletteIds,
      previewColors,
    };
  });
}

function buildCollectionsAfterPaletteAdd(
  currentCollections: SerializedCollection[],
  currentPalettes: SerializedPalette[],
  addedPalette: SerializedPalette,
  collectionId: string
) {
  const previewColorByPaletteId = new Map(
    currentPalettes.map((palette) => [palette._id, palette.colors[0]])
  );
  previewColorByPaletteId.set(addedPalette._id, addedPalette.colors[0]);

  return currentCollections.map((collection) => {
    if (collection._id !== collectionId || collection.paletteIds.includes(addedPalette._id)) {
      return collection;
    }

    const nextPaletteIds = [...collection.paletteIds, addedPalette._id];
    const previewColors = nextPaletteIds
      .slice(0, 3)
      .map((paletteId) => previewColorByPaletteId.get(paletteId))
      .filter((color): color is string => typeof color === "string");

    return {
      ...collection,
      paletteIds: nextPaletteIds,
      previewColors,
    };
  });
}

export default function DashboardPage() {
  const [activeView, setActiveView] = useState<DashboardView>("dashboard");
  const mainRef = useRef<HTMLElement>(null);
  const paletteErrorTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const deleteOverlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const palettesRef = useRef<SerializedPalette[]>([]);

  const [palettes, setPalettes] = useState<SerializedPalette[]>([]);
  const [collections, setCollections] = useState<SerializedCollection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<SerializedCollection | null>(null);
  const [selectedPalette, setSelectedPalette] = useState<SerializedPalette | null>(null);
  const [paletteDetailReturnView, setPaletteDetailReturnView] =
    useState<PaletteDetailReturnView>("dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuCardId, setOpenMenuCardId] = useState<string | null>(null);
  const [deletingPaletteId, setDeletingPaletteId] = useState<string | null>(null);
  const [pendingDeletePaletteId, setPendingDeletePaletteId] = useState<string | null>(null);
  const [paletteErrors, setPaletteErrors] = useState<Record<string, string>>({});
  const [remixColors, setRemixColors] = useState<string[] | null>(null);
  const [remixSourcePaletteId, setRemixSourcePaletteId] = useState<string | null>(null);
  const [openMenuCollectionId, setOpenMenuCollectionId] = useState<string | null>(null);
  const [pendingCollectionAction, setPendingCollectionAction] = useState<PendingCollectionAction | null>(null);
  const [isProcessingCollectionAction, setIsProcessingCollectionAction] = useState(false);
  const collectionActionOverlayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [palettesRes, collectionsRes] = await Promise.all([
        fetch("/api/palettes"),
        fetch("/api/collections"),
      ]);

      if (!palettesRes.ok || !collectionsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const [palettesData, collectionsData] = await Promise.all([
        palettesRes.json(),
        collectionsRes.json(),
      ]);

      setPalettes(palettesData);
      setCollections(collectionsData);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Something went wrong loading your data. Please try refreshing.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    palettesRef.current = palettes;
  }, [palettes]);

  useEffect(() => {
    // Fulfill exact window scrolling requirement plus the container scrolling for the CSS layout
    window.scrollTo({ top: 0, behavior: "smooth" });
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeView]);

  useEffect(() => {
    if (!selectedCollection) return;

    const updatedCollection = collections.find(
      (collection) => collection._id === selectedCollection._id
    );

    if (!updatedCollection) {
      if (activeView === "collection-detail") {
        setActiveView("collections");
      }
      setSelectedCollection(null);
      return;
    }

    if (updatedCollection !== selectedCollection) {
      setSelectedCollection(updatedCollection);
    }
  }, [activeView, collections, selectedCollection]);

  useEffect(() => {
    if (!selectedPalette) return;

    const updatedPalette = palettes.find((palette) => palette._id === selectedPalette._id);

    if (!updatedPalette) {
      if (activeView === "palette-detail") {
        setActiveView(paletteDetailReturnView);
      }
      setSelectedPalette(null);
      return;
    }

    if (updatedPalette !== selectedPalette) {
      setSelectedPalette(updatedPalette);
    }
  }, [activeView, paletteDetailReturnView, palettes, selectedPalette]);

  useEffect(() => {
    return () => {
      Object.values(paletteErrorTimeoutsRef.current).forEach((timeoutId) => clearTimeout(timeoutId));
      if (deleteOverlayTimeoutRef.current) {
        clearTimeout(deleteOverlayTimeoutRef.current);
      }
      if (collectionActionOverlayTimeoutRef.current) {
        clearTimeout(collectionActionOverlayTimeoutRef.current);
      }
    };
  }, []);

  const clearPaletteError = useCallback((paletteId: string) => {
    const timeoutId = paletteErrorTimeoutsRef.current[paletteId];
    if (timeoutId) {
      clearTimeout(timeoutId);
      delete paletteErrorTimeoutsRef.current[paletteId];
    }

    setPaletteErrors((currentErrors) => {
      if (!(paletteId in currentErrors)) {
        return currentErrors;
      }

      const nextErrors = { ...currentErrors };
      delete nextErrors[paletteId];
      return nextErrors;
    });
  }, []);

  const showPaletteError = useCallback((paletteId: string) => {
    const existingTimeoutId = paletteErrorTimeoutsRef.current[paletteId];
    if (existingTimeoutId) {
      clearTimeout(existingTimeoutId);
    }

    setPaletteErrors((currentErrors) => ({
      ...currentErrors,
      [paletteId]: DELETE_ERROR_MESSAGE,
    }));

    paletteErrorTimeoutsRef.current[paletteId] = setTimeout(() => {
      setPaletteErrors((currentErrors) => {
        if (!(paletteId in currentErrors)) {
          return currentErrors;
        }

        const nextErrors = { ...currentErrors };
        delete nextErrors[paletteId];
        return nextErrors;
      });

      delete paletteErrorTimeoutsRef.current[paletteId];
    }, 4000);
  }, []);

  const handleCreateSuccess = () => {
    setActiveView("dashboard");
    setRemixColors(null);
    setRemixSourcePaletteId(null);
    fetchData();
  };

  const handleRemix = useCallback((colors: string[], sourcePaletteId: string) => {
    setRemixColors(colors);
    setRemixSourcePaletteId(sourcePaletteId);
    setSelectedPalette(null);
    setActiveView("create");
  }, []);

  const handleCollectionClick = (collection: SerializedCollection) => {
    setSelectedCollection(collection);
    setActiveView("collection-detail");
  };

  const handleSidebarViewChange = (view: SidebarActiveView) => {
    setSelectedPalette(null);
    setActiveView(view);
  };

  const handleTogglePaletteMenu = useCallback((cardId: string) => {
    setOpenMenuCardId((currentCardId) => (currentCardId === cardId ? null : cardId));
  }, []);

  const handleClosePaletteMenu = useCallback((cardId: string) => {
    setOpenMenuCardId((currentCardId) => (currentCardId === cardId ? null : currentCardId));
  }, []);

  const handlePaletteInteraction = useCallback((paletteId: string) => {
    clearPaletteError(paletteId);
  }, [clearPaletteError]);

  const handleToggleCollectionMenu = useCallback((collectionId: string) => {
    setOpenMenuCollectionId((current) => (current === collectionId ? null : collectionId));
  }, []);

  const handleCloseCollectionMenu = useCallback((collectionId: string) => {
    setOpenMenuCollectionId((current) => (current === collectionId ? null : current));
  }, []);

  const handleRequestDeleteCollection = useCallback((collectionId: string) => {
    setOpenMenuCollectionId(null);
    setPendingCollectionAction({ collectionId, action: "delete" });
  }, []);

  const handleRequestEmptyCollection = useCallback((collectionId: string) => {
    setOpenMenuCollectionId(null);
    setPendingCollectionAction({ collectionId, action: "empty" });
  }, []);

  const handleCancelCollectionAction = useCallback(() => {
    if (isProcessingCollectionAction) {
      return;
    }
    setPendingCollectionAction(null);
  }, [isProcessingCollectionAction]);

  const handleConfirmCollectionAction = useCallback(async () => {
    if (!pendingCollectionAction) {
      return;
    }

    const { collectionId, action } = pendingCollectionAction;
    setIsProcessingCollectionAction(true);

    try {
      if (action === "delete") {
        const response = await fetch(`/api/collections?id=${encodeURIComponent(collectionId)}`, {
          method: "DELETE",
        });

        let payload: { success?: boolean } | null = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok || payload?.success !== true) {
          throw new Error("Collection delete failed");
        }

        setPendingCollectionAction(null);
        if (collectionActionOverlayTimeoutRef.current) {
          clearTimeout(collectionActionOverlayTimeoutRef.current);
        }
        collectionActionOverlayTimeoutRef.current = setTimeout(() => {
          setCollections((current) => current.filter((c) => c._id !== collectionId));
          if (selectedCollection?._id === collectionId) {
            setSelectedCollection(null);
            setActiveView("collections");
          }
          setIsProcessingCollectionAction(false);
          collectionActionOverlayTimeoutRef.current = null;
        }, DELETE_OVERLAY_EXIT_MS);
      } else if (action === "empty") {
        const response = await fetch("/api/collections", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: collectionId, action: "empty" }),
        });

        let payload: { success?: boolean } | null = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }

        if (!response.ok || payload?.success !== true) {
          throw new Error("Collection empty failed");
        }

        setPendingCollectionAction(null);
        if (collectionActionOverlayTimeoutRef.current) {
          clearTimeout(collectionActionOverlayTimeoutRef.current);
        }
        collectionActionOverlayTimeoutRef.current = setTimeout(() => {
          setCollections((current) =>
            current.map((c) =>
              c._id === collectionId
                ? { ...c, paletteIds: [], previewColors: [] }
                : c
            )
          );
          setIsProcessingCollectionAction(false);
          collectionActionOverlayTimeoutRef.current = null;
        }, DELETE_OVERLAY_EXIT_MS);
      }
    } catch (error) {
      console.error("Failed collection action:", error);
      setPendingCollectionAction(null);
      setIsProcessingCollectionAction(false);
    }
  }, [pendingCollectionAction, selectedCollection]);

  const handleAddToCollectionSuccess = useCallback((palette: SerializedPalette, collectionId: string) => {
    setCollections((currentCollections) =>
      buildCollectionsAfterPaletteAdd(currentCollections, palettesRef.current, palette, collectionId)
    );
  }, []);

  const handleOpenPaletteDetail = useCallback(
    (palette: SerializedPalette, returnView: PaletteDetailReturnView) => {
      setOpenMenuCardId(null);
      setSelectedPalette(palette);
      setPaletteDetailReturnView(returnView);
      setActiveView("palette-detail");
    },
    []
  );

  const handleClosePaletteDetail = useCallback(() => {
    setSelectedPalette(null);
    setActiveView(paletteDetailReturnView);
  }, [paletteDetailReturnView]);

  const closeDeleteOverlay = useCallback((onAfterClose?: () => void) => {
    setPendingDeletePaletteId(null);

    if (deleteOverlayTimeoutRef.current) {
      clearTimeout(deleteOverlayTimeoutRef.current);
      deleteOverlayTimeoutRef.current = null;
    }

    if (onAfterClose) {
      deleteOverlayTimeoutRef.current = setTimeout(() => {
        onAfterClose();
        deleteOverlayTimeoutRef.current = null;
      }, DELETE_OVERLAY_EXIT_MS);
    }
  }, []);

  const handleRequestDeletePalette = useCallback((paletteId: string) => {
    clearPaletteError(paletteId);
    setOpenMenuCardId(null);
    setPendingDeletePaletteId(paletteId);
  }, [clearPaletteError]);

  const handleCancelDeletePalette = useCallback(() => {
    if (deletingPaletteId !== null) {
      return;
    }

    closeDeleteOverlay();
  }, [closeDeleteOverlay, deletingPaletteId]);

  const handleConfirmDeletePalette = useCallback(async () => {
    const paletteId = pendingDeletePaletteId;

    if (!paletteId) {
      return;
    }

    clearPaletteError(paletteId);
    setDeletingPaletteId(paletteId);

    try {
      const response = await fetch(`/api/palettes?id=${encodeURIComponent(paletteId)}`, {
        method: "DELETE",
      });

      let payload: { success?: boolean } | null = null;

      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || payload?.success !== true) {
        throw new Error("Palette delete failed");
      }

      const remainingPalettes = palettesRef.current.filter((palette) => palette._id !== paletteId);
      closeDeleteOverlay(() => {
        setPalettes(remainingPalettes);
        setCollections((currentCollections) =>
          buildCollectionsAfterPaletteDelete(currentCollections, remainingPalettes, paletteId)
        );
        clearPaletteError(paletteId);
        setDeletingPaletteId((currentPaletteId) =>
          currentPaletteId === paletteId ? null : currentPaletteId
        );
      });
    } catch (deleteError) {
      console.error("Failed to delete palette:", deleteError);
      closeDeleteOverlay(() => {
        showPaletteError(paletteId);
        setDeletingPaletteId((currentPaletteId) =>
          currentPaletteId === paletteId ? null : currentPaletteId
        );
      });
    }
  }, [clearPaletteError, closeDeleteOverlay, pendingDeletePaletteId, showPaletteError]);

  const renderContent = () => {
    // Show loading skeleton while data is being fetched
    if (isLoading) {
      return (
        <div className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 md:gap-16 max-w-[1600px] mx-auto px-4 md:px-8 w-full">
          {/* Recent Palettes Skeleton */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="h-8 w-48 bg-black/5 rounded-lg animate-pulse"></div>
              <div className="h-4 w-16 bg-black/5 rounded animate-pulse"></div>
            </div>
            <div className="flex gap-4 md:gap-6 overflow-hidden">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-[240px] md:w-[280px] shrink-0 h-[260px] bg-black/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          </section>

          {/* Library Grid Skeleton */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="h-8 w-40 bg-black/5 rounded-lg animate-pulse"></div>
              <div className="h-10 w-32 bg-black/5 rounded-full animate-pulse"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[280px] bg-black/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          </section>
        </div>
      );
    }

    // Show error state
    if (error) {
      return (
        <div className="flex-1 h-full w-full flex items-center justify-center px-4">
          <div className="text-center">
            <p className="font-display font-medium text-xl text-black/70 mb-2">Unable to load data</p>
            <p className="text-black/50 text-sm">{error}</p>
          </div>
        </div>
      );
    }

    // Global Empty State intercept
    if (activeView === "dashboard" && palettes.length === 0) {
      return (
        <div className="flex-1 h-full w-full flex items-center justify-center">
          <EmptyState heading="" subtext="" variant="hero" />
        </div>
      );
    }

    switch (activeView) {
      case "dashboard":
        return (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-12 md:gap-16 max-w-[1600px] mx-auto w-full"
          >
            <RecentPalettes
              palettes={palettes}
              onSeeAll={() => setActiveView("library")}
              openMenuCardId={openMenuCardId}
              onTogglePaletteMenu={handleTogglePaletteMenu}
              onClosePaletteMenu={handleClosePaletteMenu}
              onRequestDeletePalette={handleRequestDeletePalette}
              isMenuDisabled={deletingPaletteId !== null || pendingDeletePaletteId !== null}
              paletteErrors={paletteErrors}
              onPaletteInteraction={handlePaletteInteraction}
              onAddToCollectionSuccess={handleAddToCollectionSuccess}
              onOpenPalette={(palette) => handleOpenPaletteDetail(palette, "dashboard")}
            />
            <PaletteGrid
              palettes={palettes}
              setActiveView={setActiveView}
              openMenuCardId={openMenuCardId}
              onTogglePaletteMenu={handleTogglePaletteMenu}
              onClosePaletteMenu={handleClosePaletteMenu}
              onRequestDeletePalette={handleRequestDeletePalette}
              isMenuDisabled={deletingPaletteId !== null || pendingDeletePaletteId !== null}
              paletteErrors={paletteErrors}
              onPaletteInteraction={handlePaletteInteraction}
              onAddToCollectionSuccess={handleAddToCollectionSuccess}
              onOpenPalette={(palette) => handleOpenPaletteDetail(palette, "dashboard")}
            />
            <CollectionsRow
              collections={collections}
              palettes={palettes}
              onCollectionClick={handleCollectionClick}
              onRefetch={fetchData}
              openMenuCollectionId={openMenuCollectionId}
              onToggleCollectionMenu={handleToggleCollectionMenu}
              onCloseCollectionMenu={handleCloseCollectionMenu}
              onRequestDeleteCollection={handleRequestDeleteCollection}
              onRequestEmptyCollection={handleRequestEmptyCollection}
              isCollectionMenuDisabled={pendingCollectionAction !== null}
            />
          </motion.div>
        );

      case "library":
        return (
          <motion.div
            key="library"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full"
          >
            <div className="px-4 md:px-8 mb-2">
              <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90">Your Library</h2>
            </div>
            <PaletteGrid
              palettes={palettes}
              setActiveView={setActiveView}
              openMenuCardId={openMenuCardId}
              onTogglePaletteMenu={handleTogglePaletteMenu}
              onClosePaletteMenu={handleClosePaletteMenu}
              onRequestDeletePalette={handleRequestDeletePalette}
              isMenuDisabled={deletingPaletteId !== null || pendingDeletePaletteId !== null}
              paletteErrors={paletteErrors}
              onPaletteInteraction={handlePaletteInteraction}
              onAddToCollectionSuccess={handleAddToCollectionSuccess}
              onOpenPalette={(palette) => handleOpenPaletteDetail(palette, "library")}
            />
          </motion.div>
        );

      case "collections":
        return (
          <motion.div
            key="collections"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="pb-32 md:pb-24 pt-4 md:pt-8 flex flex-col gap-6 max-w-[1600px] mx-auto w-full"
          >
            <div className="px-4 md:px-8 mb-2">
              <h2 className="font-display font-bold text-4xl md:text-5xl text-black/90">Collections</h2>
            </div>
            <CollectionsRow
              collections={collections}
              palettes={palettes}
              onCollectionClick={handleCollectionClick}
              onRefetch={fetchData}
              openMenuCollectionId={openMenuCollectionId}
              onToggleCollectionMenu={handleToggleCollectionMenu}
              onCloseCollectionMenu={handleCloseCollectionMenu}
              onRequestDeleteCollection={handleRequestDeleteCollection}
              onRequestEmptyCollection={handleRequestEmptyCollection}
              isCollectionMenuDisabled={pendingCollectionAction !== null}
            />
          </motion.div>
        );

      case "explore":
        return (
          <motion.div
            key="explore"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            <ExploreView onRemix={handleRemix} />
          </motion.div>
        );

      case "create":
        return (
          <motion.div
            key="create"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            <CreatePaletteView
              collections={collections}
              onBack={() => {
                setRemixColors(null);
                setRemixSourcePaletteId(null);
                setActiveView("dashboard");
              }}
              onSuccess={handleCreateSuccess}
              remixColors={remixColors ?? undefined}
              remixSourcePaletteId={remixSourcePaletteId ?? undefined}
            />
          </motion.div>
        );

      case "collection-detail":
        if (!selectedCollection) {
          return null;
        }

        return (
          <motion.div
            key="collection-detail"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            <CollectionDetailView
              collection={selectedCollection}
              palettes={palettes}
              onBack={() => setActiveView("collections")}
              openMenuCardId={openMenuCardId}
              onTogglePaletteMenu={handleTogglePaletteMenu}
              onClosePaletteMenu={handleClosePaletteMenu}
              onRequestDeletePalette={handleRequestDeletePalette}
              isMenuDisabled={deletingPaletteId !== null || pendingDeletePaletteId !== null}
              paletteErrors={paletteErrors}
              onPaletteInteraction={handlePaletteInteraction}
              onAddToCollectionSuccess={handleAddToCollectionSuccess}
              onOpenPalette={(palette) => handleOpenPaletteDetail(palette, "collection-detail")}
            />
          </motion.div>
        );

      case "palette-detail":
        if (!selectedPalette) {
          return null;
        }

        return (
          <motion.div
            key="palette-detail"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="w-full"
          >
            <PaletteDetailView
              palette={selectedPalette}
              backLabel={
                paletteDetailReturnView === "library"
                  ? "Library"
                  : paletteDetailReturnView === "collection-detail"
                    ? selectedCollection?.name ?? "Collection"
                    : "Dashboard"
              }
              onBack={handleClosePaletteDetail}
            />
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Sidebar
        activeView={
          activeView === "collection-detail"
            ? "collections"
            : activeView === "palette-detail"
              ? paletteDetailReturnView === "collection-detail"
                ? "collections"
                : paletteDetailReturnView
              : activeView
        }
        setActiveView={handleSidebarViewChange}
      />
      <div className="flex-1 flex flex-col md:ml-[220px] overflow-hidden w-full relative">
        <DashboardHeader />
        <main ref={mainRef} className="flex-1 overflow-y-auto w-full overflow-x-hidden">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </main>
      </div>

      <DeletePaletteOverlay
        isOpen={pendingDeletePaletteId !== null}
        isDeleting={deletingPaletteId !== null}
        onCancel={handleCancelDeletePalette}
        onConfirm={handleConfirmDeletePalette}
      />

      <CollectionActionOverlay
        isOpen={pendingCollectionAction !== null}
        actionType={pendingCollectionAction?.action ?? null}
        isProcessing={isProcessingCollectionAction}
        onCancel={handleCancelCollectionAction}
        onConfirm={handleConfirmCollectionAction}
      />
    </>
  );
}
