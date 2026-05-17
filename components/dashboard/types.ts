import type { NarrativeStyle } from "@/lib/types/narrative";

export type SerializedPalette = {
  _id: string;
  name: string;
  colors: string[];
  origin: "Photo" | "Music" | "Fragrance" | "Moment";
  narrativeExcerpt: string;
  narrativeCinematic?: string;
  narrativeSparse?: string;
  narrativePoetic?: string;
  narrativeStyle?: NarrativeStyle;
  narrativeGeneratedAt?: string;
  isPublished: boolean;
  photoOrigin?: {
    url: string;
    fileId: string;
    caption: string;
    description?: string;
  };
  originDetails?: {
    // Legacy palettes may store the full fragrance text in this field.
    fragranceName?: string;
    fragranceDescription?: string;
    momentText?: string;
    musicName?: string;
    musicLink?: string;
    musicNote?: string;
    photoSourceNote?: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type SerializedCollection = {
  _id: string;
  name: string;
  paletteIds: string[];
  previewColors: string[];
  createdAt: string;
  updatedAt: string;
};
