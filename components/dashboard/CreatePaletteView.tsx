"use client";

import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  Camera,
  Music,
  Wind,
  Clock,
} from "lucide-react";
import type { SerializedCollection } from "./types";

type PaletteOrigin = "Photo" | "Music" | "Fragrance" | "Moment";

interface CreatePaletteViewProps {
  collections: SerializedCollection[];
  onBack: () => void;
  onSuccess: () => void;
}

const DEFAULT_COLOR = "#9E9E9E";

const ORIGIN_OPTIONS: { value: PaletteOrigin; label: string; icon: React.ElementType }[] = [
  { value: "Photo", label: "Photo", icon: Camera },
  { value: "Music", label: "Music", icon: Music },
  { value: "Fragrance", label: "Fragrance", icon: Wind },
  { value: "Moment", label: "Moment", icon: Clock },
];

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

export default function CreatePaletteView({ collections, onBack, onSuccess }: CreatePaletteViewProps) {
  // Color selection state
  const [colorCount, setColorCount] = useState(4);
  const [colors, setColors] = useState<string[]>(Array(6).fill(DEFAULT_COLOR));
  const colorInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Palette name state
  const [paletteName, setPaletteName] = useState("");

  // Origin state
  const [selectedOrigin, setSelectedOrigin] = useState<PaletteOrigin | null>(null);
  const [momentText, setMomentText] = useState("");
  const [fragranceName, setFragranceName] = useState("");
  const [musicName, setMusicName] = useState("");
  const [musicLink, setMusicLink] = useState("");
  const [photoSourceNote, setPhotoSourceNote] = useState("");

  // Settings state
  const [isPublished, setIsPublished] = useState(false);
  const [addToCollection, setAddToCollection] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState("");

  // Form state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");

  const handleColorChange = (index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    setColors(newColors);
  };

  const openColorPicker = (index: number) => {
    colorInputRefs.current[index]?.click();
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate colors — check that the active colors are not all default grey
    const activeColors = colors.slice(0, colorCount);
    const allDefault = activeColors.every((c) => c === DEFAULT_COLOR);
    if (allDefault) {
      newErrors.colors = "Please pick at least one custom color.";
    }

    // Validate name
    if (!paletteName.trim()) {
      newErrors.name = "Please name your palette.";
    }

    // Validate origin
    if (!selectedOrigin) {
      newErrors.origin = "Please select what inspired this palette.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);

    // Build originDetails
    const originDetails: Record<string, string> = {};
    switch (selectedOrigin) {
      case "Moment":
        if (momentText.trim()) originDetails.momentText = momentText.trim();
        break;
      case "Fragrance":
        if (fragranceName.trim()) originDetails.fragranceName = fragranceName.trim();
        break;
      case "Music":
        if (musicName.trim()) originDetails.musicName = musicName.trim();
        if (musicLink.trim()) originDetails.musicLink = musicLink.trim();
        break;
      case "Photo":
        if (photoSourceNote.trim()) originDetails.photoSourceNote = photoSourceNote.trim();
        break;
    }

    try {
      const res = await fetch("/api/palettes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: paletteName.trim(),
          colors: colors.slice(0, colorCount),
          origin: selectedOrigin,
          isPublished,
          collectionId: addToCollection && selectedCollectionId ? selectedCollectionId : undefined,
          originDetails: Object.keys(originDetails).length > 0 ? originDetails : undefined,
        }),
      });

      if (res.status === 201) {
        onSuccess();
      } else {
        const data = await res.json();
        setSubmitError(data.error || "Something went wrong. Please try again.");
      }
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full border border-[#E0DCD4] rounded-xl px-4 py-3 text-sm font-medium text-black/80 bg-white placeholder:text-black/30 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/10 transition-colors";

  return (
    <div className="pb-32 md:pb-24 pt-4 md:pt-8 max-w-[640px] mx-auto w-full px-4 md:px-8">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-black/50 hover:text-black/80 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {/* Heading */}
      <h1 className="font-display font-bold text-3xl md:text-4xl text-black/90 mb-10">
        Create a Palette.
      </h1>

      {/* ---- Section 1: Color Selection ---- */}
      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Your Colors
        </span>

        {/* Color count pills */}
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

        {/* Color blocks */}
        <div className="flex items-center gap-3 mb-3">
          {Array.from({ length: colorCount }).map((_, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => openColorPicker(i)}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="w-16 h-16 rounded-xl cursor-pointer border border-black/5 shadow-sm"
              style={{ backgroundColor: colors[i] }}
            />
          ))}
          {/* Hidden color inputs */}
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

      {/* ---- Section 2: Palette Name ---- */}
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

      {/* ---- Section 3: Sensory Origin ---- */}
      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          What Inspired This?
        </span>

        {/* Origin cards grid */}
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

        {/* Conditional origin inputs */}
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
            >
              <label className="text-xs font-medium text-black/50 block mb-2">
                Name or describe the fragrance.
              </label>
              <input
                type="text"
                value={fragranceName}
                onChange={(e) => setFragranceName(e.target.value)}
                placeholder="Petrichor. My grandmother's kitchen in monsoon season."
                className={inputClass}
              />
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
              {/* Disabled upload area */}
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-black/10 rounded-xl py-8 px-4 opacity-50">
                <Camera className="w-8 h-8 text-black/25 mb-2" />
                <p className="text-xs text-black/35 italic">Photo upload coming soon</p>
              </div>
              <div>
                <label className="text-xs font-medium text-black/50 block mb-2">
                  Describe the source
                </label>
                <input
                  type="text"
                  value={photoSourceNote}
                  onChange={(e) => setPhotoSourceNote(e.target.value)}
                  placeholder="35mm film scan, Alps, 2018."
                  className={inputClass}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ---- Section 4: Settings ---- */}
      <section className="mb-10">
        <span className="text-[10px] uppercase font-bold tracking-widest text-black/40 block mb-4">
          Settings
        </span>

        <div className="flex flex-col gap-4">
          {/* Public toggle */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-black/80">Make this palette public</p>
              <p className="text-xs text-black/40 mt-0.5">Others can see and remix your palette.</p>
            </div>
            <ToggleSwitch isOn={isPublished} onToggle={() => setIsPublished(!isPublished)} />
          </div>

          {/* Collection toggle */}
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
                  {collections.length > 0 ? (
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
                  ) : (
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

      {/* ---- Section 5: Submit ---- */}
      <section className="mb-8">
        <motion.button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          whileHover={!isSubmitting ? { scale: 1.01 } : {}}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="w-full bg-[#111111] text-white px-6 py-3.5 rounded-full text-sm font-medium hover:bg-black/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Creating..." : "Create Palette →"}
        </motion.button>
        {submitError && (
          <p className="text-xs text-red-500 text-center mt-2">{submitError}</p>
        )}
      </section>
    </div>
  );
}
