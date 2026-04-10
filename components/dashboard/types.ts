export type SerializedPalette = {
  _id: string;
  name: string;
  colors: string[];
  origin: "Photo" | "Music" | "Fragrance" | "Moment";
  narrativeExcerpt: string;
  isPublished: boolean;
  photoOrigin?: {
    url: string;
    fileId: string;
    caption: string;
  };
  originDetails?: {
    fragranceName?: string;
    momentText?: string;
    musicName?: string;
    musicLink?: string;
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
