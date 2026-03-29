export type MockPalette = {
  id: string
  name: string
  colors: string[]
  origin: "Photo" | "Music" | "Fragrance" | "Moment"
  narrativeExcerpt: string
  createdAt: string
  collectionId?: string
}

export const mockPalettes: MockPalette[] = [
  {
    id: "1",
    name: "Late August",
    colors: ["#C8A951", "#D4826A", "#7E9B8A", "#4A6670"],
    origin: "Moment",
    narrativeExcerpt: "It's the last warm Sunday before everything changes. The light hits the kitchen floor at an angle it won't hit again until next year.",
    createdAt: "2024-08-18",
    collectionId: "1"
  },
  {
    id: "2",
    name: "3AM Kitchen",
    colors: ["#2C2C2C", "#4A4A4A", "#F5F0E8", "#C8A951"],
    origin: "Moment",
    narrativeExcerpt: "The hum of the refrigerator. The orange circle of the stove light. Everyone else is asleep and you are the only person awake in the world.",
    createdAt: "2024-09-02",
    collectionId: "1"
  },
  {
    id: "3",
    name: "The Drive Home",
    colors: ["#3D5A6B", "#6B8F71", "#D4B896", "#C47B5A", "#E8D5A3"],
    origin: "Music",
    narrativeExcerpt: "The Sunday after. Everything slightly off its shelf.",
    createdAt: "2024-09-15"
  },
  {
    id: "4",
    name: "Petrichor",
    colors: ["#8B9E6E", "#6B7F5A", "#C4B89A", "#4A5C4A"],
    origin: "Fragrance",
    narrativeExcerpt: "The color of waiting. Of not quite yet. Of the word almost.",
    createdAt: "2024-10-01",
    collectionId: "2"
  },
  {
    id: "5",
    name: "Alps, January",
    colors: ["#E8EEF2", "#B8CDD6", "#7A9BAD", "#4A6B7A", "#2C4A5A"],
    origin: "Photo",
    narrativeExcerpt: "Cold that has weight. Silence that has color. The mountain does not care that you are there.",
    createdAt: "2024-10-12"
  },
  {
    id: "6",
    name: "Before the Call",
    colors: ["#8B6B8B", "#6B4A6B", "#C4A0C4", "#E8D4E8"],
    origin: "Moment",
    narrativeExcerpt: "The two minutes before a flight boards and you've already said goodbye. Time moves differently here.",
    createdAt: "2024-11-03",
    collectionId: "2"
  }
]
