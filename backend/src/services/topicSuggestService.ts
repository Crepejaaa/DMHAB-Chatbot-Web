import Groq from "groq-sdk";
import type { ChatTopicKey } from "./groqService";
import {
  mapChipsToCards,
  TOPIC_CHIP_MAP,
  TOPIC_CHIPS,
  TopicChipId,
} from "../data/topicChips";
import { DassSeverity } from "./assessmentParser";

export const TOPIC_SUGGEST_MODEL = "openai/gpt-oss-120b";
export const TOPIC_SUGGEST_TIMEOUT_MS = 8000;
export const TOPIC_SUGGEST_MAX_REASON_LENGTH = 200;

export interface DassSummaryForPrompt {
  depression: DassSeverity | null;
  anxiety: DassSeverity | null;
  stress: DassSeverity | null;
}

export interface TopicSuggestResponse {
  cards: ChatTopicKey[];
  ranking?: ChatTopicKey[];
  reason?: string;
  fallback?: boolean;
}

export interface GroqLikeClient {
  chat: {
    completions: {
      create: (params: {
        model: string;
        messages: Array<{ role: "system" | "user"; content: string }>;
        temperature: number;
        response_format: { type: "json_object" };
      }) => Promise<{
        choices?: Array<{ message?: { content?: string | null } }>;
      }>;
    };
  };
}

const DASS_SEVERITY_LABELS_TH: readonly string[] = [
  "ปกติ",
  "เล็กน้อย",
  "ปานกลาง",
  "รุนแรง",
  "รุนแรงมาก",
];

const DASS_SEVERITY_LABELS_EN: readonly string[] = [
  "Normal",
  "Mild",
  "Moderate",
  "Severe",
  "Extremely severe",
];

const CARD_LABELS_TH: Readonly<Record<ChatTopicKey, string>> = {
  love: "ความรักและความสัมพันธ์",
  study: "การเรียนและการสอบ",
  work: "การทำงานและภาระงาน",
  family: "ครอบครัวและคนในบ้าน",
  money: "การเงินและค่าใช้จ่าย",
  friends: "เพื่อนและการเข้าสังคม",
  self: "ความรู้สึกต่อตัวเอง",
  sleep: "การนอนและการพักผ่อน",
};

const CARD_LABELS_EN: Readonly<Record<ChatTopicKey, string>> = {
  love: "Love & Relationships",
  study: "Study & Exams",
  work: "Work & Workload",
  family: "Family & Home",
  money: "Money & Finances",
  friends: "Friends & Social",
  self: "Self & Identity",
  sleep: "Sleep & Rest",
};

const formatDassSeverity = (
  severity: DassSeverity | null,
  locale: "th" | "en"
): string => {
  if (severity === null) {
    return locale === "en" ? "Unknown" : "ไม่ทราบ";
  }
  return locale === "en"
    ? DASS_SEVERITY_LABELS_EN[severity]
    : DASS_SEVERITY_LABELS_TH[severity];
};

const CANONICAL_CHIP_ORDER: Readonly<Record<TopicChipId, number>> =
  TOPIC_CHIPS.reduce((acc, chip, idx) => {
    acc[chip.id] = idx;
    return acc;
  }, {} as Record<TopicChipId, number>);

export const sortChipsCanonically = (
  chips: readonly TopicChipId[]
): TopicChipId[] =>
  [...chips].sort((a, b) => CANONICAL_CHIP_ORDER[a] - CANONICAL_CHIP_ORDER[b]);

export const TOPIC_SUGGEST_SYSTEM_PROMPT = `You are "Nong Mook" (น้องมุกห่วงใย), a gentle mental-wellbeing chat companion for Thai university students.
Your ONLY task is to rank 1 to 3 conversation topic cards from the allowed list provided by the user based on the stress chips they selected and their latest DASS-21 dimension levels.

STRICT RULES:
1. Return ONLY valid JSON with exact shape: { "ranking": ["<card_key>", ...], "reason": "<one gentle sentence>" }.
2. "ranking" MUST contain 1 to 3 unique card keys chosen STRICTLY from the allowed cards list. Never invent or include any card outside the allowed list.
3. The order in which chips are listed has NO meaning. Rank the allowed cards based on the number and weight of selected chips that relate to each card.
4. Do NOT diagnose any mental health condition, do NOT recommend medical treatment, and do NOT mention DASS scores, DASS levels, or assessment results in "reason".
5. Do NOT weight or assume any problem category is inherently more severe than another (treat all topic categories with equal weight).
6. "reason" MUST be written in the requested language ("th" = Thai, "en" = English), MUST specifically reference the stress topics (chip names) the user selected rather than a generic sentence, and be at most 1 short sentence (under 200 characters) in Nong Mook's warm and gentle tone.`;

export const buildTopicSuggestMessages = (
  chips: readonly TopicChipId[],
  allowedCards: readonly ChatTopicKey[],
  dassSummary: DassSummaryForPrompt,
  locale: "th" | "en"
): Array<{ role: "system" | "user"; content: string }> => {
  const canonicalChips = sortChipsCanonically(chips);
  const canonicalCards = mapChipsToCards(canonicalChips).filter((c) =>
    allowedCards.includes(c)
  );
  const finalCards = canonicalCards.length > 0 ? canonicalCards : allowedCards;

  const chipLabels = canonicalChips
    .filter((id) => id !== "other")
    .map((id) =>
      locale === "en" ? TOPIC_CHIP_MAP[id].labelEn : TOPIC_CHIP_MAP[id].labelTh
    );

  const cardDescriptions = finalCards.map((key) =>
    locale === "en"
      ? `${key} (${CARD_LABELS_EN[key]})`
      : `${key} (${CARD_LABELS_TH[key]})`
  );

  const userContent = [
    `Requested response language: ${locale}`,
    `Selected stress chips: ${chipLabels.join(", ")}`,
    `Allowed cards (choose 1 to 3 keys ONLY from this list): ${cardDescriptions.join(", ")}`,
    `Latest DASS-21 levels (context only — NEVER mention in reason): Depression=${formatDassSeverity(
      dassSummary.depression,
      locale
    )}, Anxiety=${formatDassSeverity(
      dassSummary.anxiety,
      locale
    )}, Stress=${formatDassSeverity(dassSummary.stress, locale)}`,
  ].join("\n");

  return [
    { role: "system", content: TOPIC_SUGGEST_SYSTEM_PROMPT },
    { role: "user", content: userContent },
  ];
};

export const parseAndValidateAiSuggestion = (
  rawContent: string | null | undefined,
  allowedCards: readonly ChatTopicKey[]
): { ranking: ChatTopicKey[]; reason: string } | null => {
  if (typeof rawContent !== "string" || !rawContent.trim()) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const obj = parsed as { ranking?: unknown; reason?: unknown };
  if (
    !Array.isArray(obj.ranking) ||
    obj.ranking.length < 1 ||
    obj.ranking.length > 3
  ) {
    return null;
  }

  const allowedSet = new Set<string>(allowedCards);
  const seen = new Set<ChatTopicKey>();
  const ranking: ChatTopicKey[] = [];

  for (const item of obj.ranking) {
    if (typeof item !== "string" || !allowedSet.has(item)) {
      return null;
    }
    const key = item as ChatTopicKey;
    if (seen.has(key)) {
      return null;
    }
    seen.add(key);
    ranking.push(key);
  }

  if (typeof obj.reason !== "string") {
    return null;
  }
  const trimmedReason = obj.reason.trim();
  if (!trimmedReason || trimmedReason.length > TOPIC_SUGGEST_MAX_REASON_LENGTH) {
    return null;
  }

  return { ranking, reason: trimmedReason };
};

let defaultGroqClient: GroqLikeClient | null = null;
const getDefaultGroqClient = (): GroqLikeClient | null => {
  if (!process.env.GROQ_API_KEY) return null;
  if (!defaultGroqClient) {
    defaultGroqClient = new Groq({ apiKey: process.env.GROQ_API_KEY }) as unknown as GroqLikeClient;
  }
  return defaultGroqClient;
};

export const suggestTopicsWithAi = async (options: {
  chips: readonly TopicChipId[];
  dassSummary: DassSummaryForPrompt;
  locale: "th" | "en";
  groqClient?: GroqLikeClient | null;
  timeoutMs?: number;
}): Promise<TopicSuggestResponse> => {
  const { chips, dassSummary, locale } = options;
  const timeoutMs = options.timeoutMs ?? TOPIC_SUGGEST_TIMEOUT_MS;
  const cards = mapChipsToCards(chips);

  // 0 or 1 card -> return immediately without calling AI
  if (cards.length === 0) {
    return { cards: [] };
  }
  if (cards.length === 1) {
    return { cards, ranking: cards };
  }

  const client =
    options.groqClient !== undefined ? options.groqClient : getDefaultGroqClient();

  if (!client) {
    return { fallback: true, cards };
  }

  const messages = buildTopicSuggestMessages(chips, cards, dassSummary, locale);

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const completion = await Promise.race([
      client.chat.completions.create({
        model: TOPIC_SUGGEST_MODEL,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI_TIMEOUT")), timeoutMs);
      }),
    ]);

    const content = completion?.choices?.[0]?.message?.content;
    const validated = parseAndValidateAiSuggestion(content, cards);
    if (!validated) {
      return { fallback: true, cards };
    }

    return {
      cards,
      ranking: validated.ranking,
      reason: validated.reason,
    };
  } catch {
    // Do NOT log sensitive chips or AI ranking
    return { fallback: true, cards };
  } finally {
    if (timer) clearTimeout(timer);
  }
};
