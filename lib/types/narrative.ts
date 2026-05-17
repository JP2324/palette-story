export const narrativeStyles = ["cinematic", "sparse", "poetic"] as const

export type NarrativeStyle = (typeof narrativeStyles)[number]

export type NarrativeOriginType = "photo" | "music" | "fragrance" | "moment" | null

export type NarrativeGenerationResponse = {
  cinematic: string
  sparse: string
  poetic: string
}

export type NarrativeGenerationRequest = {
  colors: string[]
  originType: NarrativeOriginType
  photoCaption?: string
  photoDescription?: string
  trackName?: string
  musicNote?: string
  fragranceName?: string
  fragranceDescription?: string
  momentText?: string
}
