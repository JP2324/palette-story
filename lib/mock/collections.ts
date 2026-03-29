export type MockCollection = {
  id: string
  name: string
  paletteCount: number
  previewColors: string[]
}

export const mockCollections: MockCollection[] = [
  {
    id: "1",
    name: "The Novel",
    paletteCount: 2,
    previewColors: ["#C8A951", "#2C2C2C", "#4A6670"]
  },
  {
    id: "2",
    name: "Brand Exploration — Round 1",
    paletteCount: 2,
    previewColors: ["#8B9E6E", "#8B6B8B", "#E8D4E8"]
  }
]
