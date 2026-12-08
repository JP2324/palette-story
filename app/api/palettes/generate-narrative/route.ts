import { NextResponse } from "next/server"
import { auth } from "@clerk/nextjs/server"
import {
  type NarrativeGenerationRequest,
  type NarrativeGenerationResponse,
  type NarrativeOriginType,
} from "@/lib/types/narrative"

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/
const VALID_ORIGIN_TYPES: Exclude<NarrativeOriginType, null>[] = [
  "photo",
  "music",
  "fragrance",
  "moment",
]
const NARRATIVE_RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    cinematic: { type: "string" },
    sparse: { type: "string" },
    poetic: { type: "string" },
  },
  required: ["cinematic", "sparse", "poetic"],
  additionalProperties: false,
}

type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      role?: string
      parts?: Array<{
        text?: string
        thought?: boolean
      }>
    }
    finishReason?: string
    finishMessage?: string
  }>
  modelVersion?: string
  usageMetadata?: {
    promptTokenCount?: number
    candidatesTokenCount?: number
    thoughtsTokenCount?: number
    totalTokenCount?: number
  }
}

type GeminiApiErrorPayload = {
  error?: {
    code?: number
    message?: string
    status?: string
    details?: unknown
  }
}

function isRequestRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getOptionalTrimmedString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function parsePositiveIntEnv(value: string | undefined) {
  if (!value?.trim()) {
    return undefined
  }

  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) && parsedValue > 0
    ? Math.floor(parsedValue)
    : undefined
}

function parseFiniteNumberEnv(value: string | undefined) {
  if (!value?.trim()) {
    return undefined
  }

  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : undefined
}

function parseNarrativeRequest(
  rawBody: unknown
):
  | { ok: true; value: NarrativeGenerationRequest }
  | { ok: false; error: string } {
  if (!isRequestRecord(rawBody)) {
    return { ok: false, error: "Invalid request body" }
  }

  if (!Array.isArray(rawBody.colors) || rawBody.colors.length === 0) {
    return { ok: false, error: "At least one hex color is required" }
  }

  const colors = rawBody.colors.map((color) =>
    typeof color === "string" ? color.trim() : color
  )

  for (const color of colors) {
    if (typeof color !== "string" || !HEX_REGEX.test(color)) {
      return { ok: false, error: "Colors must be valid hex values" }
    }
  }

  const originType =
    rawBody.originType === null
      ? null
      : typeof rawBody.originType === "string" &&
          VALID_ORIGIN_TYPES.includes(rawBody.originType as Exclude<NarrativeOriginType, null>)
        ? (rawBody.originType as Exclude<NarrativeOriginType, null>)
        : undefined

  if (originType === undefined) {
    return {
      ok: false,
      error: "Origin type must be photo, music, fragrance, moment, or null",
    }
  }

  return {
    ok: true,
    value: {
      colors,
      originType,
      photoCaption: getOptionalTrimmedString(rawBody.photoCaption),
      photoDescription: getOptionalTrimmedString(rawBody.photoDescription),
      trackName: getOptionalTrimmedString(rawBody.trackName),
      musicNote: getOptionalTrimmedString(rawBody.musicNote),
      fragranceName: getOptionalTrimmedString(rawBody.fragranceName),
      fragranceDescription: getOptionalTrimmedString(rawBody.fragranceDescription),
      momentText: getOptionalTrimmedString(rawBody.momentText),
    },
  }
}

function buildOriginContext(input: NarrativeGenerationRequest) {
  switch (input.originType) {
    case "music":
      return [
        "Origin context:",
        "The palette was inspired by music.",
        ...(input.trackName ? [`Track name: ${input.trackName}`] : []),
        ...(input.musicNote ? [`User reflection: ${input.musicNote}`] : []),
        "Let the music subtly influence the mood, energy, and emotional weather of the writing.",
        "Do not write a music review and do not describe the song literally. The music is context for emotional direction, not the subject.",
        "Weight guidance: palette colors 50%; music context 50%.",
      ]
    case "photo":
      return [
        "Origin context:",
        "The palette was inspired by a photo, but no image is being provided to you.",
        "You only have the user's written description of the photo.",
        ...(input.photoCaption ? [`Photo caption: ${input.photoCaption}`] : []),
        ...(input.photoDescription ? [`Photo description: ${input.photoDescription}`] : []),
        "Let the writing absorb the photo's mood, atmosphere, texture, and emotional meaning without inventing unrelated stories or details.",
        "The result should feel emotionally adjacent to the feeling of the photo.",
        "Weight guidance: palette colors 40%; photo context 60%.",
      ]
    case "fragrance":
      return [
        "Origin context:",
        "The palette was inspired by a fragrance.",
        ...(input.fragranceName ? [`Fragrance name: ${input.fragranceName}`] : []),
        ...(input.fragranceDescription ? [`Fragrance description: ${input.fragranceDescription}`] : []),
        "Let the fragrance influence sensory language, emotional texture, memory associations, and atmospheric feeling.",
        "Use premium editorial language that evokes sensation without becoming literal.",
        "Directional examples of emotional language that works: cedar smoke, linen, warmth, rain, amber, nostalgia, softness, cold air, sunlight. These are directions, not words to copy.",
        "Weight guidance: palette colors 45%; fragrance context 55%.",
      ]
    case "moment":
      return [
        "Origin context:",
        "The palette was inspired by a personal moment or memory.",
        ...(input.momentText ? [`Moment text: ${input.momentText}`] : []),
        "The moment text is the strongest emotional input and should guide the narrative direction most strongly.",
        "Honor the emotional truth of what the user described without embellishing or fabricating unrelated details.",
        "Weight guidance: palette colors 35%; moment context 65%.",
      ]
    default:
      return [
        "Origin context:",
        "No sensory origin context was provided.",
        "Generate the narratives entirely from the emotional and aesthetic reading of the palette colors alone.",
      ]
  }
}

function buildNarrativePrompt(input: NarrativeGenerationRequest) {
  return [
    "You are a premium creative writing assistant specializing in emotional, editorial-quality writing for a color palette app.",
    "Your writing must feel human, emotionally intelligent, perceptive, and premium.",
    "Never sound like AI. Never be generic, melodramatic, cliche, hollow, or over-explained.",
    "Never mention hex codes. Never quote the hex codes. Never describe the task. Never explain your process.",
    "The writing should feel as though the palette emotionally understood the person who created it.",
    "",
    "Palette interpretation:",
    `Private reference colors for interpretation only: ${input.colors.join(", ")}`,
    "Interpret the colors emotionally and aesthetically through atmosphere, light, temperature, texture, time of day, and emotional tension.",
    "Do not include raw hex values or technical color language in the output.",
    "",
    ...buildOriginContext(input),
    "",
    "Write three distinct narratives with these style directions:",
    "Cinematic: vivid, scene-like, immersive, emotionally rich. It should read like a restrained moment from a film, grounded in a physical or emotional scene. Let it carry movement or time, as if it could be an opening shot or a quiet turning point between two characters.",
    "Sparse: restrained, quiet, minimal. Emotionally subtle. Modern editorial tone. Short sentences or fragments are welcome. Let the feeling live between the words, like a caption in a contemporary art exhibition or a line from a design magazine.",
    "Poetic: lyrical, metaphorical, emotionally expressive without becoming overwrought. Use rhythm and imagery carefully. No forced rhyme. Let it feel like a prose poem or a passage from literary fiction.",
    "",
    "Length requirement: each narrative should be approximately 60 to 120 words. Concise but emotionally complete.",
    "",
    "Output format instructions:",
    "Respond with only a valid JSON object.",
    "Do not include markdown, code fences, headings, commentary, preamble, or explanation.",
    'The JSON must contain exactly these three keys and nothing else: "cinematic", "sparse", "poetic".',
    "Each value must be a string containing the full narrative text.",
    "The entire response must be directly parseable with JSON.parse().",
    "Your response will be parsed with JSON.parse(). Invalid JSON will fail the request.",
    "Return the full complete JSON object with all three required keys in a single finished response.",
  ].join("\n")
}

function getGeminiText(response: GeminiGenerateContentResponse) {
  const parts = response.candidates?.[0]?.content?.parts ?? []
  return parts
    .filter((part) => !part.thought)
    .map((part) => (typeof part.text === "string" ? part.text : ""))
    .join("")
    .trim()
}

function sanitizeNarrativeJson(rawText: string) {
  const trimmed = rawText.trim()

  if (!trimmed) {
    return trimmed
  }

  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim()

  if (unfenced.startsWith("{") && unfenced.endsWith("}")) {
    return unfenced
  }

  const firstBraceIndex = unfenced.indexOf("{")
  const lastBraceIndex = unfenced.lastIndexOf("}")

  if (firstBraceIndex !== -1 && lastBraceIndex !== -1 && firstBraceIndex < lastBraceIndex) {
    return unfenced.slice(firstBraceIndex, lastBraceIndex + 1).trim()
  }

  return unfenced
}

function validateNarrativeResponse(
  value: unknown
): NarrativeGenerationResponse | null {
  if (!isRequestRecord(value)) {
    return null
  }

  const keys = Object.keys(value)

  if (
    keys.length !== 3 ||
    !keys.includes("cinematic") ||
    !keys.includes("sparse") ||
    !keys.includes("poetic")
  ) {
    return null
  }

  const cinematic =
    typeof value.cinematic === "string" && value.cinematic.trim()
      ? value.cinematic.trim()
      : ""
  const sparse =
    typeof value.sparse === "string" && value.sparse.trim()
      ? value.sparse.trim()
      : ""
  const poetic =
    typeof value.poetic === "string" && value.poetic.trim()
      ? value.poetic.trim()
      : ""

  if (!cinematic || !sparse || !poetic) {
    return null
  }

  return {
    cinematic,
    sparse,
    poetic,
  }
}

function getNarrativeStructureErrorMessage(finishReason?: string) {
  if (finishReason === "MAX_TOKENS") {
    return "Narrative generation was truncated. Please try again."
  }

  return "Narrative generation produced an invalid response structure. Please try again."
}

function parseGeminiErrorBody(rawBody: string) {
  if (!rawBody) {
    return { apiMessage: undefined, apiStatus: undefined, apiDetails: undefined }
  }

  try {
    const parsed = JSON.parse(rawBody) as GeminiApiErrorPayload
    return {
      apiMessage: parsed.error?.message,
      apiStatus: parsed.error?.status,
      apiDetails: parsed.error?.details,
    }
  } catch {
    return {
      apiMessage: rawBody.slice(0, 500),
      apiStatus: undefined,
      apiDetails: undefined,
    }
  }
}

export async function POST(request: Request) {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Gemini settings are configured in .env.local on the server and never exposed to the browser.
  const geminiModel = process.env.GEMINI_MODEL?.trim().replace(/^models\//, "")
  const temperature = parseFiniteNumberEnv(process.env.GEMINI_TEMPERATURE)
  const maxOutputTokens = parsePositiveIntEnv(process.env.GEMINI_MAX_OUTPUT_TOKENS)
  const thinkingLevel = process.env.GEMINI_THINKING_LEVEL?.trim().toUpperCase() || undefined

  if (!process.env.GEMINI_API_KEY?.trim() || !geminiModel) {
    console.error(
      "Narrative generation is not configured: GEMINI_API_KEY or GEMINI_MODEL is missing"
    )
    return NextResponse.json(
      { error: "Narrative generation is not configured on the server." },
      { status: 500 }
    )
  }

  if (process.env.NODE_ENV !== "production") {
    console.log("Gemini model:", geminiModel)
    console.log("Gemini temperature:", temperature)
    console.log("Gemini max output tokens:", maxOutputTokens)
    console.log("Gemini thinking level:", thinkingLevel)
  }

  let rawBody: unknown

  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const requestBody = parseNarrativeRequest(rawBody)

  if (requestBody.ok === false) {
    return NextResponse.json({ error: requestBody.error }, { status: 400 })
  }

  let geminiResponse: Response

  try {
    const geminiEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`

    geminiResponse = await fetch(geminiEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY.trim(),
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: buildNarrativePrompt(requestBody.value),
              },
            ],
          },
        ],
        generationConfig: {
          ...(temperature !== undefined ? { temperature } : {}),
          ...(maxOutputTokens !== undefined ? { maxOutputTokens } : {}),
          responseMimeType: "application/json",
          responseJsonSchema: NARRATIVE_RESPONSE_JSON_SCHEMA,
          ...(thinkingLevel
            ? {
                thinkingConfig: {
                  thinkingLevel,
                },
              }
            : {}),
        },
      }),
    })
  } catch (error) {
    console.error("Narrative generation request failed", {
      model: geminiModel,
      temperature,
      maxOutputTokens,
      thinkingLevel,
      errorMessage: error instanceof Error ? error.message : "Unknown network error",
    })
    return NextResponse.json(
      { error: "Narrative generation failed. Please try again." },
      { status: 502 }
    )
  }

  if (!geminiResponse.ok) {
    const responseBody = await geminiResponse.text().catch(() => "")
    const { apiMessage, apiStatus, apiDetails } = parseGeminiErrorBody(responseBody)
    console.error("Gemini failed", {
      model: geminiModel,
      temperature,
      maxOutputTokens,
      thinkingLevel,
      status: geminiResponse.status,
      apiStatus,
      apiMessage,
      ...(apiDetails !== undefined ? { apiDetails } : {}),
    })
    return NextResponse.json(
      { error: "Narrative generation failed. Please try again." },
      { status: 502 }
    )
  }

  let geminiBody: GeminiGenerateContentResponse

  try {
    geminiBody = (await geminiResponse.json()) as GeminiGenerateContentResponse
  } catch (error) {
    console.error("Gemini narrative generation returned invalid JSON:", error)
    return NextResponse.json(
      { error: "Narrative generation failed. Please try again." },
      { status: 502 }
    )
  }

  if (process.env.NODE_ENV !== "production") {
    console.dir(geminiBody, { depth: null })
  }

  const rawNarratives = getGeminiText(geminiBody)
  const finishReason = geminiBody.candidates?.[0]?.finishReason ?? "UNKNOWN"

  if (!rawNarratives) {
    console.error("Gemini returned no narrative text", {
      model: geminiModel,
      maxOutputTokens,
      thinkingLevel,
      finishReason,
      usageMetadata: geminiBody.usageMetadata,
    })
    return NextResponse.json(
      {
        error: getNarrativeStructureErrorMessage(finishReason),
      },
      { status: 500 }
    )
  }

  if (process.env.NODE_ENV !== "production") {
    console.log("Gemini response length:", rawNarratives.length)
    console.log("Gemini finish reason:", finishReason)
    console.log("Raw Gemini response:", rawNarratives)
  }

  const sanitizedNarratives = sanitizeNarrativeJson(rawNarratives)

  if (process.env.NODE_ENV !== "production") {
    console.log("Sanitized Gemini response length:", sanitizedNarratives.length)
    console.log("Sanitized Gemini response:", sanitizedNarratives)
  }

  let parsedNarratives: unknown

  try {
    parsedNarratives = JSON.parse(sanitizedNarratives)
  } catch (error) {
    console.error("Failed to parse Gemini narrative response:", {
      model: geminiModel,
      maxOutputTokens,
      thinkingLevel,
      finishReason,
      errorMessage: error instanceof Error ? error.message : "Invalid JSON",
      rawNarrativesLength: rawNarratives.length,
    })
    return NextResponse.json(
      {
        error: getNarrativeStructureErrorMessage(finishReason),
      },
      { status: 500 }
    )
  }

  const validatedNarratives = validateNarrativeResponse(parsedNarratives)

  if (!validatedNarratives) {
    console.error("Gemini narrative response failed schema validation", {
      model: geminiModel,
      maxOutputTokens,
      thinkingLevel,
      finishReason,
      returnedKeys: isRequestRecord(parsedNarratives) ? Object.keys(parsedNarratives) : [],
    })
    return NextResponse.json(
      {
        error: getNarrativeStructureErrorMessage(finishReason),
      },
      { status: 500 }
    )
  }

  return NextResponse.json(validatedNarratives, { status: 200 })
}
