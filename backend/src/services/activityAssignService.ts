import Groq from "groq-sdk";
import prisma from "../prismaClient";
import { ACTIVITIES, getActivityByKey, RecommendedActivity } from "../data/activities";
import { FOLLOW_UP_DAYS } from "../data/scales";
import type { ChatTopicKey } from "./groqService";
import type { GroqLikeClient } from "./topicSuggestService";

export const ACTIVITY_ASSIGN_MODEL = "openai/gpt-oss-120b";
export const ACTIVITY_ASSIGN_TIMEOUT_MS = 8000;
const FOLLOW_UP_MS = FOLLOW_UP_DAYS * 24 * 60 * 60 * 1000;

export interface SessionMessageForActivity {
  sender: string;
  message: string;
}

export interface ActivitySelectionResult {
  activityKeys: string[];
  usedFallback: boolean;
}

const getSelectableCatalog = (): RecommendedActivity[] =>
  ACTIVITIES.filter((a) => !(a as RecommendedActivity & { legacyOnly?: boolean }).legacyOnly);

export const pickFallbackActivityKeys = (
  topic: string | null | undefined,
  count: number = 2
): string[] => {
  const catalog = getSelectableCatalog();
  const topicMatched = topic
    ? catalog.filter(
        (act) =>
          act.suggestedTopics === "all" ||
          (Array.isArray(act.suggestedTopics) &&
            act.suggestedTopics.includes(topic as ChatTopicKey))
      )
    : [];

  const pool = topicMatched.length >= count ? topicMatched : catalog;
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length)).map((a) => a.key);
};

export const parseAndValidateAiActivityKeys = (
  rawContent: string | null | undefined,
  allowedKeys: ReadonlySet<string>,
  maxCount: number = 2
): string[] | null => {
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

  const obj = parsed as { activityKeys?: unknown };
  if (
    !Array.isArray(obj.activityKeys) ||
    obj.activityKeys.length < 1 ||
    obj.activityKeys.length > maxCount
  ) {
    return null;
  }

  const seen = new Set<string>();
  const valid: string[] = [];
  for (const item of obj.activityKeys) {
    if (typeof item !== "string" || !allowedKeys.has(item) || seen.has(item)) {
      return null;
    }
    seen.add(item);
    valid.push(item);
  }

  return valid;
};

const ACTIVITY_ASSIGN_SYSTEM_PROMPT = `You are "Nong Mook" (น้องมุกห่วงใย), a supportive mental-wellbeing companion.
Read the conversation transcript and:
1. Identify the user's top 1 to 3 interests or themes they talked about.
2. Select exactly 2 distinct self-care activities from the provided catalog that best fit the user's interests and situation.

STRICT RULES:
- Return ONLY valid JSON with shape: { "interests": ["..."], "activityKeys": ["<key1>", "<key2>"] }.
- Every key in "activityKeys" MUST exist verbatim in the provided catalog keys and MUST be unique (no duplicates).
- Never invent new keys.`;

let defaultGroqClient: GroqLikeClient | null = null;
const getDefaultGroqClient = (): GroqLikeClient | null => {
  if (!process.env.GROQ_API_KEY) return null;
  if (!defaultGroqClient) {
    defaultGroqClient = new Groq({ apiKey: process.env.GROQ_API_KEY }) as unknown as GroqLikeClient;
  }
  return defaultGroqClient;
};

/**
 * Uses AI to analyze user interests from the conversation and pick 2 catalog activityKeys.
 * Falls back to topic-based selection on timeout, error, or invalid keys.
 * NEVER stores or logs the analyzed interests.
 */
export const selectActivityKeysWithAi = async (options: {
  messages: readonly SessionMessageForActivity[];
  topic: string | null | undefined;
  groqClient?: GroqLikeClient | null;
  timeoutMs?: number;
}): Promise<ActivitySelectionResult> => {
  const { messages, topic } = options;
  const timeoutMs = options.timeoutMs ?? ACTIVITY_ASSIGN_TIMEOUT_MS;
  const catalog = getSelectableCatalog();
  const allowedKeys = new Set(catalog.map((a) => a.key));

  const client =
    options.groqClient !== undefined ? options.groqClient : getDefaultGroqClient();

  const userMessages = messages.filter((m) => String(m.sender) === "USER" && m.message?.trim());
  if (!client || userMessages.length === 0) {
    return { activityKeys: pickFallbackActivityKeys(topic, 2), usedFallback: true };
  }

  const transcript = messages
    .slice(-20)
    .map((m) => `${String(m.sender) === "USER" ? "User" : "Bot"}: ${m.message}`)
    .join("\n");

  const catalogList = catalog
    .map((a) => `- ${a.key}: ${a.nameTh} (${a.nameEn})`)
    .join("\n");

  const userPrompt = [
    `Conversation topic: ${topic || "general"}`,
    `Conversation transcript:\n${transcript}`,
    `Available activity catalog (choose EXACTLY 2 unique keys from this list):\n${catalogList}`,
  ].join("\n\n");

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const completion = await Promise.race([
      client.chat.completions.create({
        model: ACTIVITY_ASSIGN_MODEL,
        messages: [
          { role: "system", content: ACTIVITY_ASSIGN_SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI_TIMEOUT")), timeoutMs);
      }),
    ]);

    const rawContent = completion?.choices?.[0]?.message?.content;
    const validated = parseAndValidateAiActivityKeys(rawContent, allowedKeys, 2);
    if (!validated) {
      return { activityKeys: pickFallbackActivityKeys(topic, 2), usedFallback: true };
    }

    // If AI returned only 1 valid key, top up with 1 non-duplicate fallback key
    if (validated.length < 2) {
      const extras = pickFallbackActivityKeys(topic, 4).filter((k) => !validated.includes(k));
      if (extras.length > 0) validated.push(extras[0]);
    }

    return { activityKeys: validated.slice(0, 2), usedFallback: false };
  } catch {
    return { activityKeys: pickFallbackActivityKeys(topic, 2), usedFallback: true };
  } finally {
    if (timer) clearTimeout(timer);
  }
};

export const enrichAssignedActivity = (row: any) => {
  const catalog = getActivityByKey(row.activityKey) as
    | (RecommendedActivity & { group?: string; media?: Array<{ label: string; url: string }> })
    | undefined;
  return {
    id: row.id,
    userId: row.userId,
    sessionId: row.sessionId ?? null,
    activityKey: row.activityKey,
    topic: row.topic ?? null,
    assignedAt: row.assignedAt,
    expiresAt: row.expiresAt,
    deletedAt: row.deletedAt ?? null,
    nameTh: catalog?.nameTh || row.activityKey,
    nameEn: catalog?.nameEn || row.activityKey,
    howToTh: catalog?.howToTh || "",
    howToEn: catalog?.howToEn || "",
    group: catalog?.group || "STRESS_RELIEF",
    source: catalog?.source || null,
    media: catalog?.media || [],
  };
};

/**
 * Idempotently assigns 2 activities (14-day lifespan) when a chat session ends.
 * Stores ONLY activityKey in UserActivity (never stores AI interest analysis).
 */
export const assignActivitiesForEndedSession = async (
  userId: number,
  sessionId: number,
  topic: string | null | undefined,
  messages: readonly SessionMessageForActivity[]
) => {
  const existing = await prisma.userActivity.findMany({
    where: { userId, sessionId, deletedAt: null },
    orderBy: { id: "asc" },
  });

  if (existing.length > 0) {
    return existing.map(enrichAssignedActivity);
  }

  const { activityKeys } = await selectActivityKeysWithAi({ messages, topic });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + FOLLOW_UP_MS);

  const created = [];
  for (const key of activityKeys) {
    const row = await prisma.userActivity.create({
      data: {
        userId,
        sessionId,
        activityKey: key,
        topic: topic || null,
        assignedAt: now,
        expiresAt,
      },
    });
    created.push(enrichAssignedActivity(row));
  }

  return created;
};
