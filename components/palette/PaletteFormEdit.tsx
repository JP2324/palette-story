"use client";

import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { upload, type UploadResponse } from "@imagekit/next";
import {
  ArrowLeft,
  Camera,
  X,
  Music,
  Wind,
  Clock,
} from "lucide-react";
import type {
  NarrativeGenerationRequest,
  NarrativeGenerationResponse,
  NarrativeStyle,
} from "@/lib/types/narrative";
import type { SerializedCollection, SerializedPalette } from "../dashboard/types";

type PaletteOrigin = "Photo" | "Music" | "Fragrance" | "Moment";
type PhotoOriginMetadata = {
  url: string;
  fileId: string;
  caption: string;
  description?: string;
};
type UploadAuthResponse = {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
};

export type PaletteFormEditInitialData = SerializedPalette & {
  collectionId?: string;
};

interface PaletteFormEditProps {
  initialData: PaletteFormEditInitialData;
}

const DEFAULT_COLOR = "#9E9E9E";
const JPEG_ERROR_MESSAGE = "Only JPG/JPEG images are supported.";
const IMAGEKIT_URL_ENDPOINT = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT ?? "";

const ORIGIN_OPTIONS: { value: PaletteOrigin; label: string; icon: React.ElementType }[] = [
  { value: "Photo", label: "Photo", icon: Camera },
  { value: "Music", label: "Music", icon: Music },
  { value: "Fragrance", label: "Fragrance", icon: Wind },
  { value: "Moment", label: "Moment", icon: Clock },
];
const NARRATIVE_STYLE_ORDER: NarrativeStyle[] = ["cinematic", "sparse", "poetic"];
const NARRATIVE_STYLE_LABELS: Record<NarrativeStyle, string> = {
  cinematic: "Cinematic",
  sparse: "Sparse",
  poetic: "Poetic",
};

function ToggleSwitch({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="relative w-[44px] h-[24px] rounded-full transition-colors flex-shrink-0"
      style={{ backgroundColor: isOn ? "#111111" : "#D4D0C8" }}
    >
      <motion.div
        className="absolute top-[2px] left-[2px] w-[20px] h-[20px] rounded-full bg-white shadow-sm"
        animate={{ x: isOn ? 20 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </button>
  );
}

function getImageKitUploadUrl(response: UploadResponse) {
  if (typeof response.url === "string" && response.url.trim()) {
    return response.url;
  }

  if (typeof response.filePath === "string" && response.filePath.trim() && IMAGEKIT_URL_ENDPOINT) {
    return `${IMAGEKIT_URL_ENDPOINT.replace(/\/$/, "")}/${response.filePath.replace(/^\//, "")}`;
  }

  return "";
}

function getNarrativeOriginType(origin: PaletteOrigin | null): NarrativeGenerationRequest["originType"] {
  switch (origin) {
    case "Photo":
      return "photo";
    case "Music":
      return "music";
    case "Fragrance":
      return "fragrance";
    case "Moment":
      return "moment";
    default:
      return null;
  }
}

function joinNarrativeRequirements(requirements: string[]) {
  if (requirements.length <= 1) {
    return requirements[0] ?? "";
  }

  if (requirements.length === 2) {
    return `${requirements[0]} and ${requirements[1]}`;
  }

  return `${requirements.slice(0, -1).join(", ")}, and ${requirements[requirements.length - 1]}`;
}

function buildNarrativeHint(requirements: string[]) {
  const sentence = joinNarrativeRequirements(requirements);

  if (!sentence) {
    return "";
  }

  return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)} to generate a narrative.`;
}

function getSelectedNarrativePayload(
  narratives: NarrativeGenerationResponse | null,
  selectedStyle: NarrativeStyle | null
) {
  if (!narratives || !selectedStyle) {
    return undefined;
  }

  const narrativeGeneratedAt = new Date().toISOString();

  switch (selectedStyle) {
    case "cinematic":
      return {
        narrativeCinematic: narratives.cinematic,
        narrativeStyle: selectedStyle,
        narrativeGeneratedAt,
      };
    case "sparse":
      return {
        narrativeSparse: narratives.sparse,
        narrativeStyle: selectedStyle,
        narrativeGeneratedAt,
      };
    case "poetic":
      return {
        narrativePoetic: narratives.poetic,
        narrativeStyle: selectedStyle,
        narrativeGeneratedAt,
      };
    default:
      return undefined;
  }
}

function PhotoPreviewOverlay({
  isOpen,
  imageUrl,
  onClose,
}: {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
}) {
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

  if (typeof document === "undefined") {
    return null;
  }

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && imageUrl && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 px-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Photo preview"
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
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white/80 transition hover:bg-black hover:text-white"
              aria-label="Close photo preview"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={imageUrl}
              alt="Selected photo preview"
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function getInitialColorCount(colors: string[]) {
  return Math.min(6, Math.max(3, colors.length || 3));
}

function getInitialColors(colors: string[]) {
  return Array.from({ length: 6 }, (_, index) => colors[index] ?? DEFAULT_COLOR);
}

export default function PaletteFormEdit({ initialData }: PaletteFormEditProps) {
  const router = useRouter();
  const colorInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const draggedColorIndexRef = useRef<number | null>(null);

  const [colorCount, setColorCount] = useState(() => getInitialColorCount(initialData.colors));
  const [colors, setColors] = useState<string[]>(() => getInitialColors(initialData.colors));

  const [paletteName, setPaletteName] = useState(initialData.name);

  const [selectedOrigin, setSelectedOrigin] = useState<PaletteOrigin | null>(initialData.origin);
  const [momentText, setMomentText] = useState(initialData.originDetails?.momentText ?? "");
  const [fragranceName, setFragranceName] = useState(initialData.originDetails?.fragranceName ?? "");
  const [fragranceDescription, setFragranceDescription] = useState(
    initialData.originDetails?.fragranceDescription ?? ""
  );
  const [musicName, setMusicName] = useState(initialData.originDetails?.musicName ?? "");
  const [musicLink, setMusicLink] = useState(initialData.originDetails?.musicLink ?? "");
  const [musicNote, setMusicNote] = useState(initialData.originDetails?.musicNote ?? "");
  const [savedPhotoOrigin, setSavedPhotoOrigin] = useState<PhotoOriginMetadata | null>(
    initialData.photoOrigin ?? null
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState(initialData.photoOrigin?.url ?? "");
  const [photoCaption, setPhotoCaption] = useState(initialData.photoOrigin?.caption ?? "");
  const [photoDescription, setPhotoDescription] = useState(
    initialData.photoOrigin?.description ?? ""
  );
  const [photoError, setPhotoError] = useState("");
  const [isPhotoStaging, setIsPhotoStaging] = useState(false);
  const [photoUploadProgress, setPhotoUploadProgress] = useState<number | null>(null);
  const [isPhotoPreviewOpen, setIsPhotoPreviewOpen] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const photoObjectUrlRef = useRef<string | null>(null);
  const photoStagingTimeoutRef = useRef<number | null>(null);

  const [isPublished, setIsPublished] = useState(initialData.isPublished);
  const [addToCollection, setAddToCollection] = useState(Boolean(initialData.collectionId));
  const [selectedCollectionId, setSelectedCollectionId] = useState(initialData.collectionId ?? "");
  const [collections, setCollections] = useState<SerializedCollection[]>([]);
  const [collectionsLoaded, setCollectionsLoaded] = useState(false);
  const [collectionsLoading, setCollectionsLoading] = useState(false);
  const [collectionsError, setCollectionsError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [generatedNarratives, setGeneratedNarratives] =
    useState<NarrativeGenerationResponse | null>(null);
  const [selectedNarrativeStyle, setSelectedNarrativeStyle] = useState<NarrativeStyle | null>(null);
  const [isGeneratingNarrative, setIsGeneratingNarrative] = useState(false);
  const [narrativeError, setNarrativeError] = useState("");
  const [narrativeSelectionError, setNarrativeSelectionError] = useState("");

  useEffect(() => {
    return () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
      }

      if (photoStagingTimeoutRef.current !== null) {
        window.clearTimeout(photoStagingTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!addToCollection || collectionsLoaded) {
      return;
    }

    const controller = new AbortController();

    setCollectionsLoading(true);
    setCollectionsError("");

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
        setCollectionsLoaded(true);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to load collections:", error);
        setCollectionsError("Failed to load collections.");
      } finally {
        if (!controller.signal.aborted) {
          setCollectionsLoading(false);
        }
      }
    };

    loadCollections();

    return () => {
      controller.abort();
    };
  }, [addToCollection, collectionsLoaded]);

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    setColors(newColors);
  };

  const openColorPicker = (index: number) => {
    colorInputRefs.current[index]?.click();
  };

  const activeColors = colors.slice(0, colorCount);
  const narrativeRequirements: string[] = [];

  if (!paletteName.trim()) {
    narrativeRequirements.push("add a palette name");
  }

  if (activeColors.length === 0) {
    narrativeRequirements.push("choose at least one color");
  }

  switch (selectedOrigin) {
    case "Photo":
      if (!photoPreviewUrl.trim()) {
        narrativeRequirements.push("upload a photo");
      }
      if (!photoDescription.trim()) {
        narrativeRequirements.push("describe your photo");
      }
      break;
    case "Music":
      if (!musicName.trim()) {
        narrativeRequirements.push("add a track name");
      }
      if (!musicNote.trim()) {
        narrativeRequirements.push("write a reflection about the music");
      }
      break;
    case "Fragrance":
      if (!fragranceName.trim()) {
        narrativeRequirements.push("name the fragrance");
      }
      if (!fragranceDescription.trim()) {
        narrativeRequirements.push("describe the fragrance");
      }
      break;
    case "Moment":
      if (!momentText.trim()) {
        narrativeRequirements.push("describe the moment");
      }
      break;
    default:
      break;
  }

  const canGenerateNarrative = narrativeRequirements.length === 0 && !isGeneratingNarrative;
  const narrativeHint = buildNarrativeHint(narrativeRequirements);

  const handleColorDrop = (targetIndex: number) => {
    const sourceIndex = draggedColorIndexRef.current;
    draggedColorIndexRef.current = null;

    if (sourceIndex === null || sourceIndex === targetIndex || sourceIndex >= colorCount) {
      return;
    }

    const activeColors = colors.slice(0, colorCount);
    const [movedColor] = activeColors.splice(sourceIndex, 1);
    activeColors.splice(targetIndex, 0, movedColor);

    const nextColors = [...colors];
    activeColors.forEach((color, index) => {
      nextColors[index] = color;
    });
    setColors(nextColors);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    const activeColors = colors.slice(0, colorCount);
    const allDefault = activeColors.every((c) => c === DEFAULT_COLOR);
    if (allDefault) {
      newErrors.colors = "Please pick at least one custom color.";
    }

    if (!paletteName.trim()) {
      newErrors.name = "Please name your palette.";
    }

    if (!selectedOrigin) {
      newErrors.origin = "Please select what inspired this palette.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearPhotoObjectUrl = () => {
    if (photoObjectUrlRef.current) {
      URL.revokeObjectURL(photoObjectUrlRef.current);
      photoObjectUrlRef.current = null;
    }
  };

  const handlePhotoFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (file.type !== "image/jpeg") {
      clearPhotoObjectUrl();
      setPhotoFile(null);
      setPhotoPreviewUrl(savedPhotoOrigin?.url ?? "");
      if (!savedPhotoOrigin) {
        setPhotoCaption("");
        setPhotoDescription("");
      }
      setPhotoError(JPEG_ERROR_MESSAGE);
      setIsPhotoStaging(false);
      setPhotoUploadProgress(null);
      return;
    }

    clearPhotoObjectUrl();
    const objectUrl = URL.createObjectURL(file);
    photoObjectUrlRef.current = objectUrl;
    setPhotoFile(file);
    setPhotoPreviewUrl(objectUrl);
    setPhotoError("");
    setPhotoUploadProgress(null);
    setIsPhotoStaging(true);

    if (photoStagingTimeoutRef.current !== null) {
      window.clearTimeout(photoStagingTimeoutRef.current);
    }

    photoStagingTimeoutRef.current = window.setTimeout(() => {
      setIsPhotoStaging(false);
      photoStagingTimeoutRef.current = null;
    }, 300);
  };

  const handleRemovePhoto = () => {
    clearPhotoObjectUrl();
    setSavedPhotoOrigin(null);
    setPhotoFile(null);
    setPhotoPreviewUrl("");
    setPhotoCaption("");
    setPhotoDescription("");
    setPhotoError("");
    setIsPhotoStaging(false);
    setPhotoUploadProgress(null);
    setIsPhotoPreviewOpen(false);

    if (photoStagingTimeoutRef.current !== null) {
      window.clearTimeout(photoStagingTimeoutRef.current);
      photoStagingTimeoutRef.current = null;
    }
  };

  const uploadPhoto = async (file: File): Promise<PhotoOriginMetadata> => {
    if (file.type !== "image/jpeg") {
      setPhotoError(JPEG_ERROR_MESSAGE);
      throw new Error(JPEG_ERROR_MESSAGE);
    }

    const authResponse = await fetch("/api/upload-auth");

    if (!authResponse.ok) {
      throw new Error(
        authResponse.status === 401
          ? "Please sign in again to upload a photo."
          : "Photo upload could not be prepared. Please try again."
      );
    }

    const authParams = (await authResponse.json()) as UploadAuthResponse;
    setPhotoUploadProgress(0);

    const uploadedPhoto = await upload({
      file,
      fileName: file.name,
      publicKey: authParams.publicKey,
      token: authParams.token,
      expire: authParams.expire,
      signature: authParams.signature,
      folder: "/palette-story/origins/",
      transformation: {
        pre: "w-1200,c-at_max,q-75",
      },
      useUniqueFileName: true,
      onProgress: (event) => {
        if (event.lengthComputable) {
          setPhotoUploadProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    });

    const url = getImageKitUploadUrl(uploadedPhoto);
    const fileId = typeof uploadedPhoto.fileId === "string" ? uploadedPhoto.fileId : "";

    if (!url || !fileId) {
      throw new Error("Photo upload finished without the expected file details.");
    }

    return {
      url,
      fileId,
      caption: photoCaption.trim(),
      description: photoDescription.trim() || undefined,
    };
  };

  const handleGenerateNarrative = async () => {
    if (!canGenerateNarrative) {
      return;
    }

    setNarrativeError("");
    setNarrativeSelectionError("");
    setIsGeneratingNarrative(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30000);

    try {
      const requestBody: NarrativeGenerationRequest = {
        colors: activeColors,
        originType: getNarrativeOriginType(selectedOrigin),
        photoCaption: photoCaption.trim() || undefined,
        photoDescription: photoDescription.trim() || undefined,
        trackName: musicName.trim() || undefined,
        musicNote: musicNote.trim() || undefined,
        fragranceName: fragranceName.trim() || undefined,
        fragranceDescription: fragranceDescription.trim() || undefined,
        momentText: momentText.trim() || undefined,
      };

      const response = await fetch("/api/palettes/generate-narrative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(requestBody),
      });

      const data = (await response.json().catch(() => null)) as
        | (NarrativeGenerationResponse & { error?: string })
        | { error?: string }
        | null;

      if (!response.ok) {
        if (response.status === 401) {
          setNarrativeError("Please sign in again to generate a narrative.");
          return;
        }

        setNarrativeError(
          data && typeof data.error === "string"
            ? data.error
            : "Narrative generation failed. Please try again."
        );
        return;
      }

      if (
        !data ||
        typeof data.cinematic !== "string" ||
        typeof data.sparse !== "string" ||
        typeof data.poetic !== "string"
      ) {
        setNarrativeError("Narrative generation failed. Please try again.");
        return;
      }

      setGeneratedNarratives({
        cinematic: data.cinematic,
        sparse: data.sparse,
        poetic: data.poetic,
      });
      setSelectedNarrativeStyle(null);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setNarrativeError("This is taking longer than expected. Please try again.");
      } else if (typeof navigator !== "undefined" && !navigator.onLine) {
        setNarrativeError("You're offline. Check your connection and try again.");
      } else {
        setNarrativeError("We couldn't reach the narrative service. Please try again.");
      }
    } finally {
      window.clearTimeout(timeoutId);
      setIsGeneratingNarrative(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!validate()) return;

    if (generatedNarratives && !selectedNarrativeStyle) {
      setNarrativeSelectionError("Select one of the generated narratives before saving this palette.");
      return;
    }

    if (selectedOrigin === "Photo" && photoFile && photoFile.type !== "image/jpeg") {
      setPhotoError(JPEG_ERROR_MESSAGE);
      return;
    }

    setIsSubmitting(true);
    let photoOrigin: PhotoOriginMetadata | null | undefined;

    if (selectedOrigin === "Photo" && photoFile) {
      try {
        photoOrigin = await uploadPhoto(photoFile);
      } catch (error) {
        setPhotoError(error instanceof Error ? error.message : "Photo upload failed. Please try again.");
        setIsSubmitting(false);
        setPhotoUploadProgress(null);
        return;
      }
    } else if (selectedOrigin === "Photo" && savedPhotoOrigin) {
      photoOrigin = {
        ...savedPhotoOrigin,
        caption: photoCaption.trim(),
        description: photoDescription.trim() || undefined,
      };
    } else {
      photoOrigin = null;
    }

    const originDetails: Record<string, string> = {};
    switch (selectedOrigin) {
      case "Moment":
        if (momentText.trim()) originDetails.momentText = momentText.trim();
        break;
      case "Fragrance":
        if (fragranceName.trim()) originDetails.fragranceName = fragranceName.trim();
        if (fragranceDescription.trim()) originDetails.fragranceDescription = fragranceDescription.trim();
        break;
      case "Music":
        if (musicName.trim()) originDetails.musicName = musicName.trim();
        if (musicLink.trim()) originDetails.musicLink = musicLink.trim();
        if (musicNote.trim()) originDetails.musicNote = musicNote.trim();
        break;
    }

    const narrativePayload = getSelectedNarrativePayload(
      generatedNarratives,
      selectedNarrativeStyle
    );

    try {
      const res = await fetch("/api/palettes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          _id: initialData._id,
          name: paletteName.trim(),
          colors: colors.slice(0, colorCount),
          origin: selectedOrigin,
          isPublished,
          collectionId: addToCollection && selectedCollectionId ? selectedCollectionId : null,
          photoOrigin,
          originDetails: Object.keys(originDetails).length > 0 ? originDetails : undefined,
          ...(narrativePayload ?? {}),
        }),
      });

      if (res.ok) {
        router.push("/dashboard");
      } else {
        const data = await res.json();
        setSubmitError(data.error || "Failed to update palette. Please try again.");
      }
    } catch {
      setSubmitError("Failed to update palette. Please try again.");
    } finally {
      setIsSubmitting(false);
      setPhotoUploadProgress(null);
    }
  };

  const inputClass =
    "w-full border border-[#E0DCD4] rounded-xl px-4 py-3 text-sm font-medium text-black/80 bg-white placeholder:text-black/30 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/10 transition-colors";

  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 max-w-[640px] mx-auto w-full px-4 md:px-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm font-medium text-black/50 hover:text-black/80 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <h1 className="font-display font-bold text-3xl md:text-4xl text-black/90 mb-10">
        Edit Palette.
      </h1>

      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Your Colors
        </span>

        <div className="flex items-center gap-2 mb-5">
          {[3, 4, 5, 6].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setColorCount(num)}
              className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                colorCount === num
                  ? "bg-[#111111] text-white"
                  : "bg-black/5 text-black/50 hover:bg-black/10 hover:text-black/70"
              }`}
            >
              {num}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 mb-3">
          {Array.from({ length: colorCount }).map((_, i) => (
            <motion.button
              key={i}
              type="button"
              draggable
              onClick={() => openColorPicker(i)}
              onDragStart={() => {
                draggedColorIndexRef.current = i;
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => handleColorDrop(i)}
              onDragEnd={() => {
                draggedColorIndexRef.current = null;
              }}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="w-16 h-16 rounded-xl cursor-pointer border border-black/5 shadow-sm"
              style={{ backgroundColor: colors[i] }}
            />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <input
              key={`input-${i}`}
              ref={(el) => { colorInputRefs.current[i] = el; }}
              type="color"
              value={colors[i]}
              onChange={(e) => handleColorChange(i, e.target.value)}
              className="sr-only"
              tabIndex={-1}
            />
          ))}
        </div>

        <p className="text-xs text-black/35 italic">
          Click any block to pick a color. Drag to reorder.
        </p>
        {errors.colors && (
          <p className="text-xs text-red-500 mt-1">{errors.colors}</p>
        )}
      </section>

      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Name Your Palette
        </span>
        <input
          type="text"
          value={paletteName}
          onChange={(e) => {
            setPaletteName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
          }}
          placeholder="Late August. 3AM Kitchen. Before the Call."
          className={inputClass}
        />
        {errors.name && (
          <p className="text-xs text-red-500 mt-1">{errors.name}</p>
        )}
      </section>

      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          What Inspired This?
        </span>

        <div className="grid grid-cols-2 gap-3 mb-5">
          {ORIGIN_OPTIONS.map(({ value, label, icon: Icon }) => {
            const isActive = selectedOrigin === value;
            return (
              <motion.button
                key={value}
                type="button"
                onClick={() => {
                  setSelectedOrigin(value);
                  if (errors.origin) setErrors((prev) => ({ ...prev, origin: "" }));
                }}
                whileHover={{ scale: 1.01 }}
                className={`flex items-center gap-3 px-4 py-4 rounded-xl border text-left transition-colors ${
                  isActive
                    ? "border-[#111111] bg-black/[0.03]"
                    : "border-[#E0DCD4] hover:border-black/20"
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-black" : "text-black/40"}`} />
                <span className={`text-sm font-medium ${isActive ? "text-black" : "text-black/50"}`}>
                  {label}
                </span>
              </motion.button>
            );
          })}
        </div>
        {errors.origin && (
          <p className="text-xs text-red-500 mb-3">{errors.origin}</p>
        )}

        <AnimatePresence mode="wait">
          {selectedOrigin === "Moment" && (
            <motion.div
              key="moment-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
            >
              <label className="text-xs font-medium text-black/50 block mb-2">
                Describe the moment.
              </label>
              <textarea
                value={momentText}
                onChange={(e) => setMomentText(e.target.value)}
                placeholder="The two minutes before a flight boards and you've already said goodbye."
                rows={3}
                className={`${inputClass} resize-none`}
              />
            </motion.div>
          )}

          {selectedOrigin === "Fragrance" && (
            <motion.div
              key="fragrance-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col gap-3"
            >
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Name the fragrance.
                </label>
                <input
                  type="text"
                  value={fragranceName}
                  onChange={(e) => setFragranceName(e.target.value)}
                  placeholder="Chanel No. 5, Le Labo Santal 33..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Describe the fragrance.
                </label>
                <textarea
                  value={fragranceDescription}
                  onChange={(e) => setFragranceDescription(e.target.value)}
                  placeholder="What does it smell like? How does it make you feel?"
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </motion.div>
          )}

          {selectedOrigin === "Music" && (
            <motion.div
              key="music-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col gap-3"
            >
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Track or album name
                </label>
                <input
                  type="text"
                  value={musicName}
                  onChange={(e) => setMusicName(e.target.value)}
                  placeholder="Ambient Works, Track 04."
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Link (optional)
                </label>
                <input
                  type="text"
                  value={musicLink}
                  onChange={(e) => setMusicLink(e.target.value)}
                  placeholder="Spotify or Apple Music link"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Write about this music.
                </label>
                <textarea
                  value={musicNote}
                  onChange={(e) => setMusicNote(e.target.value)}
                  placeholder="What is it about this track that moved you to create this palette?"
                  rows={3}
                  className={`${inputClass} resize-none`}
                />
              </div>
            </motion.div>
          )}

          {selectedOrigin === "Photo" && (
            <motion.div
              key="photo-input"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
              className="flex flex-col gap-3"
            >
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg"
                onChange={handlePhotoFileChange}
                className="sr-only"
              />

              {photoPreviewUrl ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPhotoPreviewOpen(true)}
                    className="relative h-48 w-full overflow-hidden rounded-xl border-2 border-dashed border-black/10 bg-white text-left"
                    aria-label="Open selected photo preview"
                  >
                    <img
                      src={photoPreviewUrl}
                      alt="Selected photo"
                      className="h-full w-full object-cover"
                    />
                    {(isPhotoStaging || photoUploadProgress !== null) && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 text-white">
                        <p className="text-xs font-medium">
                          {photoUploadProgress !== null ? "Uploading photo..." : "Staging photo..."}
                        </p>
                        <div className="mt-3 h-1 w-36 overflow-hidden rounded-full bg-white/25">
                          <motion.div
                            className="h-full bg-white"
                            initial={false}
                            animate={{ width: `${photoUploadProgress ?? 100}%` }}
                            transition={{ duration: 0.2 }}
                          />
                        </div>
                      </div>
                    )}
                    {photoError && (
                      <div className="absolute inset-x-3 bottom-3 rounded-lg bg-white/95 px-3 py-2 text-xs font-medium text-red-500 shadow-sm">
                        {photoError}
                      </div>
                    )}
                  </button>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      disabled={isSubmitting}
                      className="text-xs font-medium text-black/50 transition-colors hover:text-black/80 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Change photo
                    </button>
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      disabled={isSubmitting}
                      className="text-xs font-medium text-black/35 transition-colors hover:text-black/70 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex min-h-[160px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-black/10 bg-white px-4 py-8 transition-colors hover:border-black/20 hover:bg-black/[0.02]"
                >
                  <Camera className="mb-3 h-8 w-8 text-black/25" />
                  <p className="text-sm font-medium text-black/65">Upload a photo</p>
                  <p className="mt-1 text-xs text-black/35">Click to browse from your device</p>
                  {photoError && (
                    <p className="mt-3 text-xs font-medium text-red-500">{photoError}</p>
                  )}
                </button>
              )}

              {photoPreviewUrl && (
                <div className="flex flex-col gap-3">
                  <div>
                    <label className="text-xs font-medium text-black/50 block mb-2">
                      Caption
                    </label>
                    <textarea
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder="35mm film scan, Alps, 2018."
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-black/50 block mb-2">
                      Describe this photo
                    </label>
                    <textarea
                      value={photoDescription}
                      onChange={(e) => setPhotoDescription(e.target.value)}
                      placeholder="What is it about this photo that inspired you?"
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              )}

              <PhotoPreviewOverlay
                isOpen={isPhotoPreviewOpen}
                imageUrl={photoPreviewUrl}
                onClose={() => setIsPhotoPreviewOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Narrative
        </span>

        <motion.button
          type="button"
          onClick={handleGenerateNarrative}
          disabled={!canGenerateNarrative}
          whileHover={canGenerateNarrative ? { scale: 1.01 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className={`w-full rounded-[24px] border px-5 py-4 text-left transition-colors ${
            canGenerateNarrative
              ? "border-black/10 bg-white hover:border-black/20 hover:bg-black/[0.02]"
              : "cursor-not-allowed border-[#E0DCD4] bg-black/[0.02] opacity-60"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-black/80">
                {generatedNarratives ? "Regenerate Narrative" : "Generate Narrative"}
              </p>
              <p className="mt-1 text-xs text-black/45">
                Create Cinematic, Sparse, and Poetic narrative directions in one pass.
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-black/60">
              {isGeneratingNarrative ? (
                <>
                  <span className="h-4 w-4 rounded-full border border-black/20 border-t-black/70 animate-spin" />
                  Generating...
                </>
              ) : (
                <span>{generatedNarratives ? "Generate again" : "Generate"}</span>
              )}
            </div>
          </div>
        </motion.button>

        {!canGenerateNarrative && narrativeHint && (
          <p className="mt-3 text-xs text-black/45">{narrativeHint}</p>
        )}

        {narrativeError && (
          <p className="mt-3 text-xs text-red-500">{narrativeError}</p>
        )}

        <AnimatePresence>
          {generatedNarratives && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="mt-5 grid gap-3"
            >
              {NARRATIVE_STYLE_ORDER.map((style) => {
                const isSelected = selectedNarrativeStyle === style;

                return (
                  <motion.button
                    key={style}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedNarrativeStyle(style);
                      if (narrativeSelectionError) {
                        setNarrativeSelectionError("");
                      }
                    }}
                    whileHover={{ scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 320, damping: 24 }}
                    className={`rounded-[24px] border px-5 py-5 text-left transition-colors ${
                      isSelected
                        ? "border-[#111111] bg-black/[0.03]"
                        : "border-[#E0DCD4] bg-white hover:border-black/20"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">
                        {NARRATIVE_STYLE_LABELS[style]}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] uppercase font-bold tracking-widest text-black/50">
                          Selected
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-serif text-base italic leading-7 text-black/70">
                      {generatedNarratives[style]}
                    </p>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {narrativeSelectionError && (
          <p className="mt-3 text-xs text-red-500">{narrativeSelectionError}</p>
        )}
      </section>

      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Settings
        </span>

        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-black/80">Make this palette public</p>
              <p className="text-xs text-black/40 mt-0.5">Others can see and remix your palette.</p>
            </div>
            <ToggleSwitch isOn={isPublished} onToggle={() => setIsPublished(!isPublished)} />
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-black/80">Add to a collection</p>
                <p className="text-xs text-black/40 mt-0.5">Organise this palette in a collection.</p>
              </div>
              <ToggleSwitch isOn={addToCollection} onToggle={() => setAddToCollection(!addToCollection)} />
            </div>

            <AnimatePresence>
              {addToCollection && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden"
                >
                  {collectionsLoading && (
                    <p className="mt-3 text-xs text-black/40">Loading collections…</p>
                  )}

                  {collectionsError && (
                    <p className="mt-3 text-xs text-red-500">{collectionsError}</p>
                  )}

                  {!collectionsLoading && !collectionsError && collections.length > 0 && (
                    <select
                      value={selectedCollectionId}
                      onChange={(e) => setSelectedCollectionId(e.target.value)}
                      className="mt-3 w-full border border-[#E0DCD4] rounded-xl px-4 py-3 text-sm font-medium text-black/60 bg-white focus:outline-none focus:border-black/30 transition-colors appearance-none"
                    >
                      <option value="">Select a collection…</option>
                      {collections.map((collection) => (
                        <option key={collection._id} value={collection._id}>
                          {collection.name}
                        </option>
                      ))}
                    </select>
                  )}

                  {!collectionsLoading && !collectionsError && collectionsLoaded && collections.length === 0 && (
                    <p className="mt-3 text-xs text-black/40">
                      No collections yet. Create one in the Collections view first.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="mb-8">
        {submitError && (
          <p className="text-xs text-red-500 text-center mb-2">{submitError}</p>
        )}
        <motion.button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          whileHover={!isSubmitting ? { scale: 1.01 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="w-full bg-[#111111] text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Updating..." : "Update Palette →"}
        </motion.button>
      </section>
    </div>
  );
}
