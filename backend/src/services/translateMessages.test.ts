import test from "node:test";
import assert from "node:assert/strict";
import { translateChatMessages, ChatCompletionRunner } from "./groqService";

const makeMessages = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    sender: i % 2 === 0 ? "USER" : "BOT",
    text: `ข้อความที่ ${i + 1}`,
  }));

const parseBatchFromPrompt = (prompt: string): Array<{ id: number; text: string }> => {
  const marker = "Input messages:\n";
  const idx = prompt.indexOf(marker);
  assert.ok(idx >= 0, "Prompt must contain Input messages JSON");
  return JSON.parse(prompt.slice(idx + marker.length));
};

test("R5: 25 messages splits into 3 AI calls (10, 10, 5) with failedCount = 0", async () => {
  let calls = 0;
  const batchSizes: number[] = [];

  const mockRunner: ChatCompletionRunner = async (msgs) => {
    calls += 1;
    const batch = parseBatchFromPrompt(msgs[1].content);
    batchSizes.push(batch.length);
    return JSON.stringify({
      items: batch.map((m) => ({ id: m.id, text: `EN:${m.id}` })),
    });
  };

  const result = await translateChatMessages(makeMessages(25), "en", mockRunner);
  assert.equal(calls, 3);
  assert.deepEqual(batchSizes, [10, 10, 5]);
  assert.equal(result.failedCount, 0);
  assert.equal(result.items.length, 25);
  assert.equal(result.items[0].text, "EN:1");
  assert.equal(result.items[24].text, "EN:25");
});

test("R5: batch 2 failing twice preserves batch 1 & 3 translations, keeps batch 2 original, and reports failedCount = 10", async () => {
  let calls = 0;
  const mockRunner: ChatCompletionRunner = async (msgs) => {
    calls += 1;
    const batch = parseBatchFromPrompt(msgs[1].content);
    // Batch 2 contains ids 11..20 -> fail both attempts (invalid JSON)
    if (batch[0].id === 11) {
      throw new Error("json_validate_failed");
    }
    return JSON.stringify({
      items: batch.map((m) => ({ id: m.id, text: `EN:${m.id}` })),
    });
  };

  const input = makeMessages(25);
  const result = await translateChatMessages(input, "en", mockRunner);

  // 1 call for batch 1 + 2 calls (initial + retry) for batch 2 + 1 call for batch 3 = 4
  assert.equal(calls, 4);
  assert.equal(result.failedCount, 10);
  assert.equal(result.items.length, 25);
  // Batch 1 translated
  assert.equal(result.items[0].text, "EN:1");
  assert.equal(result.items[9].text, "EN:10");
  // Batch 2 original
  assert.equal(result.items[10].text, "ข้อความที่ 11");
  assert.equal(result.items[19].text, "ข้อความที่ 20");
  // Batch 3 translated
  assert.equal(result.items[20].text, "EN:21");
  assert.equal(result.items[24].text, "EN:25");
});

test("R5: batch failing once then succeeding on retry translates all with failedCount = 0", async () => {
  let batch2Attempts = 0;
  const mockRunner: ChatCompletionRunner = async (msgs) => {
    const batch = parseBatchFromPrompt(msgs[1].content);
    if (batch[0].id === 11) {
      batch2Attempts += 1;
      if (batch2Attempts === 1) {
        // Incomplete JSON on first attempt
        return JSON.stringify({ items: [{ id: 11, text: "Only one" }] });
      }
    }
    return JSON.stringify({
      items: batch.map((m) => ({ id: m.id, text: `EN:${m.id}` })),
    });
  };

  const result = await translateChatMessages(makeMessages(25), "en", mockRunner);
  assert.equal(batch2Attempts, 2);
  assert.equal(result.failedCount, 0);
  assert.equal(result.items.length, 25);
  assert.equal(result.items[10].text, "EN:11");
  assert.equal(result.items[19].text, "EN:20");
});
