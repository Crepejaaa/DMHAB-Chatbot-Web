import test from "node:test";
import assert from "node:assert/strict";
import {
  CRISIS_FULL_FALLBACK,
  CRISIS_HOTLINE_NOTICE,
  localizeChatMessagesWithCrisisRules,
} from "./crisisTexts";

test("C3: full crisis fallback TH <-> EN bypasses AI translation completely", async () => {
  let aiCalls = 0;
  const result = await localizeChatMessagesWithCrisisRules(
    [{ id: 1, sender: "BOT", text: CRISIS_FULL_FALLBACK.th }],
    "en",
    async (msgs) => {
      aiCalls += 1;
      return {
        items: msgs.map((m) => ({ id: m.id, text: "SHOULD_NOT_BE_CALLED" })),
        failedCount: 0,
      };
    }
  );

  assert.equal(aiCalls, 0);
  assert.equal(result.failedCount, 0);
  assert.deepEqual(result.items, [{ id: 1, text: CRISIS_FULL_FALLBACK.en }]);
});

test("C3: TH bot message ending with TH 1323 hotline line strips it before AI and appends exact EN 1323 line", async () => {
  let receivedByAi: string[] = [];
  const original = `น้องมุกอยู่ตรงนี้รับฟังคุณเสมอนะคะ\n\n${CRISIS_HOTLINE_NOTICE.th}`;

  const result = await localizeChatMessagesWithCrisisRules(
    [{ id: 42, sender: "BOT", text: original }],
    "en",
    async (msgs) => {
      receivedByAi = msgs.map((m) => m.text);
      return {
        items: msgs.map((m) => ({
          id: m.id,
          text: "Nong Mook is always here to listen to you.",
        })),
        failedCount: 0,
      };
    }
  );

  assert.deepEqual(receivedByAi, ["น้องมุกอยู่ตรงนี้รับฟังคุณเสมอนะคะ"]);
  assert.equal(result.failedCount, 0);
  assert.equal(
    result.items[0].text,
    `Nong Mook is always here to listen to you.\n\n${CRISIS_HOTLINE_NOTICE.en}`
  );
});
