import test from "node:test";
import assert from "node:assert/strict";
import { ACTIVE_ACTIVITIES, ACTIVITIES } from "../data/activities";
import {
  parseAndValidateAiActivityKeys,
  pickFallbackActivityKeys,
  selectActivityKeysWithAi,
} from "./activityAssignService";
import type { GroqLikeClient } from "./topicSuggestService";

const makeMockGroq = (impl: () => Promise<string | null>): GroqLikeClient => ({
  chat: {
    completions: {
      create: async () => ({
        choices: [{ message: { content: await impl() } }],
      }),
    },
  },
});

test("parseAndValidateAiActivityKeys: rejects invalid, duplicate, empty, or out-of-catalog keys", () => {
  const allowed = new Set(ACTIVITIES.map((a) => a.key));
  const [k1, k2] = ACTIVITIES.map((a) => a.key);

  assert.deepEqual(
    parseAndValidateAiActivityKeys(
      JSON.stringify({ interests: ["music"], activityKeys: [k1, k2] }),
      allowed
    ),
    [k1, k2]
  );

  assert.equal(
    parseAndValidateAiActivityKeys(
      JSON.stringify({ activityKeys: [k1, "not_in_catalog"] }),
      allowed
    ),
    null
  );

  assert.equal(
    parseAndValidateAiActivityKeys(
      JSON.stringify({ activityKeys: [k1, k1] }),
      allowed
    ),
    null
  );

  assert.equal(
    parseAndValidateAiActivityKeys(JSON.stringify({ activityKeys: [] }), allowed),
    null
  );

  assert.equal(parseAndValidateAiActivityKeys("{broken", allowed), null);
});

test("selectActivityKeysWithAi: uses AI keys when valid and falls back to topic pool on error/invalid", async () => {
  const [k1, k2] = ACTIVITIES.map((a) => a.key);
  const sampleMessages = [
    { sender: "USER", message: "ช่วงนี้เครียดเรื่องเรียนและนอนไม่ค่อยหลับ" },
  ];

  // Valid AI response
  const okRes = await selectActivityKeysWithAi({
    messages: sampleMessages,
    topic: "study",
    groqClient: makeMockGroq(async () =>
      JSON.stringify({ interests: ["study", "sleep"], activityKeys: [k1, k2] })
    ),
  });
  assert.equal(okRes.usedFallback, false);
  assert.deepEqual(okRes.activityKeys, [k1, k2]);

  // Invalid key from AI -> fallback to 2 valid catalog keys
  const badRes = await selectActivityKeysWithAi({
    messages: sampleMessages,
    topic: "sleep",
    groqClient: makeMockGroq(async () =>
      JSON.stringify({ interests: ["sleep"], activityKeys: ["hallucinated_key"] })
    ),
  });
  assert.equal(badRes.usedFallback, true);
  assert.equal(badRes.activityKeys.length, 2);
  assert.notEqual(badRes.activityKeys[0], badRes.activityKeys[1]);

  // Error thrown -> fallback
  const errRes = await selectActivityKeysWithAi({
    messages: sampleMessages,
    topic: "study",
    groqClient: makeMockGroq(async () => {
      throw new Error("timeout");
    }),
  });
  assert.equal(errRes.usedFallback, true);
  assert.equal(errRes.activityKeys.length, 2);

  // Fallback helper returns 2 unique valid keys
  const fb = pickFallbackActivityKeys("study", 2);
  assert.equal(fb.length, 2);
  assert.notEqual(fb[0], fb[1]);
});

test("R9: excludes active keys from AI selection and falls back if AI returns an excluded key", async () => {
  const sampleMessages = [
    { sender: "USER", message: "ช่วงนี้เครียดมาก อยากฝึกหายใจ" },
  ];

  let sentPrompt = "";
  const mockClient: GroqLikeClient = {
    chat: {
      completions: {
        create: async (params: any) => {
          sentPrompt = params.messages?.[1]?.content || "";
          return {
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    interests: ["breathing"],
                    activityKeys: ["deep_breathing", "short_meditation"],
                  }),
                },
              },
            ],
          };
        },
      },
    },
  };

  const res = await selectActivityKeysWithAi({
    messages: sampleMessages,
    topic: "work",
    excludeKeys: ["deep_breathing"],
    groqClient: mockClient,
  });

  assert.equal(sentPrompt.includes("- deep_breathing:"), false);
  assert.equal(res.usedFallback, true);
  assert.equal(res.activityKeys.length, 2);
  assert.equal(res.activityKeys.includes("deep_breathing"), false);
});

test("R9: pickFallbackActivityKeys never returns keys in excludeKeys and handles 0/1 remaining", () => {
  const allActiveKeys = ACTIVE_ACTIVITIES.map((a) => a.key);
  const excluded = new Set(allActiveKeys.slice(0, allActiveKeys.length - 1));
  const lastRemaining = allActiveKeys[allActiveKeys.length - 1];

  const oneLeft = pickFallbackActivityKeys("study", 2, excluded);
  assert.deepEqual(oneLeft, [lastRemaining]);

  const noneLeft = pickFallbackActivityKeys("study", 2, allActiveKeys);
  assert.deepEqual(noneLeft, []);
});
