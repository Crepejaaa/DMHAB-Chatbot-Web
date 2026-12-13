import test from "node:test";
import assert from "node:assert/strict";
import {
  mapChipsToCards,
  TOPIC_CHIPS,
  TopicChipId,
  validateChipIds,
} from "../data/topicChips";
import {
  GroqLikeClient,
  parseAndValidateAiSuggestion,
  suggestTopicsWithAi,
} from "./topicSuggestService";

const makeMockGroq = (
  impl: () => Promise<string | null>
): { client: GroqLikeClient; getCallCount: () => number } => {
  let calls = 0;
  const client: GroqLikeClient = {
    chat: {
      completions: {
        create: async () => {
          calls += 1;
          const content = await impl();
          return { choices: [{ message: { content } }] };
        },
      },
    },
  };
  return { client, getCallCount: () => calls };
};

test("B2 table: every chip maps to exact expected card and 'other' maps to no card", () => {
  assert.equal(TOPIC_CHIPS.length, 13);

  const expected: Record<TopicChipId, string | null> = {
    grades: "study",
    coursework: "study",
    university: "study",
    money: "money",
    family: "family",
    friends: "friends",
    confidence: "self",
    no_rest: "sleep",
    sleep: "sleep",
    commute: "sleep",
    love: "love",
    part_time: "work",
    other: null,
  };

  for (const [id, card] of Object.entries(expected)) {
    const mapped = mapChipsToCards([id as TopicChipId]);
    if (card === null) {
      assert.deepEqual(mapped, []);
    } else {
      assert.deepEqual(mapped, [card]);
    }
  }

  // Multiple chips mapping to same card deduplicate cleanly
  assert.deepEqual(
    mapChipsToCards(["grades", "coursework", "university", "other"]),
    ["study"]
  );
  assert.deepEqual(mapChipsToCards(["no_rest", "sleep", "commute"]), ["sleep"]);
});

test("validateChipIds: rejects invalid IDs, duplicates, >13 items, and non-arrays", () => {
  assert.equal(validateChipIds("grades"), null);
  assert.equal(validateChipIds(null), null);
  assert.equal(validateChipIds(["unknown_chip"]), null);
  assert.equal(validateChipIds(["grades", "grades"]), null);
  assert.equal(
    validateChipIds([
      "grades",
      "coursework",
      "university",
      "money",
      "family",
      "friends",
      "confidence",
      "no_rest",
      "sleep",
      "commute",
      "love",
      "part_time",
      "other",
      "grades",
    ]),
    null
  );

  assert.deepEqual(validateChipIds([]), []);
  assert.deepEqual(validateChipIds(["grades", "money", "other"]), [
    "grades",
    "money",
    "other",
  ]);
});

test("suggestTopicsWithAi: 0 or 1 card returns immediately without calling Groq", async () => {
  const mock = makeMockGroq(async () => '{"ranking":["study"],"reason":"ok"}');

  const zeroRes = await suggestTopicsWithAi({
    chips: ["other"],
    dassSummary: { depression: 0, anxiety: 0, stress: 0 },
    locale: "th",
    groqClient: mock.client,
  });
  assert.deepEqual(zeroRes, { cards: [] });
  assert.equal(mock.getCallCount(), 0);

  const singleRes = await suggestTopicsWithAi({
    chips: ["grades", "coursework"],
    dassSummary: { depression: 0, anxiety: 0, stress: 0 },
    locale: "th",
    groqClient: mock.client,
  });
  assert.deepEqual(singleRes, { cards: ["study"], ranking: ["study"] });
  assert.equal(mock.getCallCount(), 0);
});

test("suggestTopicsWithAi: multi-card with valid mocked Groq response succeeds", async () => {
  const mock = makeMockGroq(async () =>
    JSON.stringify({
      ranking: ["study", "sleep"],
      reason: "ช่วงนี้ทั้งเรื่องเรียนและการพักผ่อนดูหนักใจ ลองเริ่มคุยเรื่องการเรียนก่อนก็ได้นะคะ",
    })
  );

  const res = await suggestTopicsWithAi({
    chips: ["grades", "sleep", "money"],
    dassSummary: { depression: 0, anxiety: 1, stress: 2 },
    locale: "th",
    groqClient: mock.client,
  });

  assert.equal(mock.getCallCount(), 1);
  assert.equal(res.fallback, undefined);
  assert.deepEqual(res.cards, ["study", "sleep", "money"]);
  assert.deepEqual(res.ranking, ["study", "sleep"]);
  assert.ok(res.reason && res.reason.length <= 200);
});

test("suggestTopicsWithAi & parser: invalid AI outputs fall back cleanly", async () => {
  // 1. Out-of-set card
  const mockOutOfSet = makeMockGroq(async () =>
    JSON.stringify({ ranking: ["love", "study"], reason: "ลองคุยเรื่องนี้ดูนะคะ" })
  );
  const res1 = await suggestTopicsWithAi({
    chips: ["grades", "money"],
    dassSummary: { depression: null, anxiety: null, stress: null },
    locale: "th",
    groqClient: mockOutOfSet.client,
  });
  assert.deepEqual(res1, { fallback: true, cards: ["study", "money"] });

  // 2. Broken JSON
  const mockBrokenJson = makeMockGroq(async () => "{not valid json");
  const res2 = await suggestTopicsWithAi({
    chips: ["grades", "money"],
    dassSummary: { depression: 0, anxiety: 0, stress: 0 },
    locale: "th",
    groqClient: mockBrokenJson.client,
  });
  assert.deepEqual(res2, { fallback: true, cards: ["study", "money"] });

  // 3. Empty ranking
  const mockEmpty = makeMockGroq(async () =>
    JSON.stringify({ ranking: [], reason: "ลองคุยดูนะคะ" })
  );
  const res3 = await suggestTopicsWithAi({
    chips: ["grades", "money"],
    dassSummary: { depression: 0, anxiety: 0, stress: 0 },
    locale: "th",
    groqClient: mockEmpty.client,
  });
  assert.deepEqual(res3, { fallback: true, cards: ["study", "money"] });

  // 4. Duplicate ranking or overly long reason
  assert.equal(
    parseAndValidateAiSuggestion(
      JSON.stringify({ ranking: ["study", "study"], reason: "ok" }),
      ["study", "money"]
    ),
    null
  );
  assert.equal(
    parseAndValidateAiSuggestion(
      JSON.stringify({ ranking: ["study"], reason: "a".repeat(201) }),
      ["study", "money"]
    ),
    null
  );

  // 5. Groq throws error -> fallback
  const mockThrows = makeMockGroq(async () => {
    throw new Error("network error");
  });
  const res5 = await suggestTopicsWithAi({
    chips: ["grades", "money"],
    dassSummary: { depression: 0, anxiety: 0, stress: 0 },
    locale: "th",
    groqClient: mockThrows.client,
  });
  assert.deepEqual(res5, { fallback: true, cards: ["study", "money"] });
});

test("C11: same chip set in two different orders produces identical prompt sent to Groq", async () => {
  const capturedPayloads: Array<Array<{ role: string; content: string }>> = [];
  const mockClient: GroqLikeClient = {
    chat: {
      completions: {
        create: async (params) => {
          capturedPayloads.push(params.messages);
          return {
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    ranking: ["study", "money"],
                    reason: "จากเรื่องเกรดและเงินไม่พอใช้ ลองเริ่มคุยเรื่องการเรียนก่อนนะคะ",
                  }),
                },
              },
            ],
          };
        },
      },
    },
  };

  await suggestTopicsWithAi({
    chips: ["money", "sleep", "grades"],
    dassSummary: { depression: 0, anxiety: 1, stress: 2 },
    locale: "th",
    groqClient: mockClient,
  });

  await suggestTopicsWithAi({
    chips: ["grades", "money", "sleep"],
    dassSummary: { depression: 0, anxiety: 1, stress: 2 },
    locale: "th",
    groqClient: mockClient,
  });

  assert.equal(capturedPayloads.length, 2);
  assert.deepEqual(capturedPayloads[0], capturedPayloads[1]);
});
