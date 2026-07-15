import type { SerializedPalette } from "@/components/dashboard/types";

export function getOriginColor(origin: SerializedPalette["origin"]) {
  switch (origin) {
    case "Photo":
      return { bg: "#A5B4C7", text: "#2C3A4D" };
    case "Music":
      return { bg: "#E6B95C", text: "#5C4716" };
    case "Fragrance":
      return { bg: "#E2B6B3", text: "#5C3835" };
    case "Moment":
      return { bg: "#B0C4B1", text: "#3E503F" };
    default:
      return { bg: "#EAE5D9", text: "#4A463B" };
  }
}

export function getNarrativeStyleLabel(style: SerializedPalette["narrativeStyle"]) {
  switch (style) {
    case "cinematic":
      return "Cinematic";
    case "sparse":
      return "Sparse";
    case "poetic":
      return "Poetic";
    default:
      return "";
  }
}

export function getSavedNarrative(palette: SerializedPalette) {
  if (palette.narrativeStyle === "cinematic" && palette.narrativeCinematic?.trim()) {
    return palette.narrativeCinematic.trim();
  }

  if (palette.narrativeStyle === "sparse" && palette.narrativeSparse?.trim()) {
    return palette.narrativeSparse.trim();
  }

  if (palette.narrativeStyle === "poetic" && palette.narrativePoetic?.trim()) {
    return palette.narrativePoetic.trim();
  }

  return (
    palette.narrativeCinematic?.trim() ||
    palette.narrativeSparse?.trim() ||
    palette.narrativePoetic?.trim() ||
    palette.narrativeExcerpt?.trim() ||
    ""
  );
}
