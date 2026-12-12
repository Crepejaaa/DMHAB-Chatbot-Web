import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFollowUpActivityContext,
  evaluateTopicFollowUpMode,
} from "./scaleFlowService";

test("evaluateTopicFollowUpMode: 14-day rule based on latest ended session", () => {
  const base = new Date("2026-12-01T00:00:00.000Z");
  const dayMs = 24 * 60 * 60 * 1000;

  // Never ended a session on this topic -> FIRST
  assert.deepEqual(evaluateTopicFollowUpMode(null, base.getTime()), {
    mode: "FIRST",
    nextFollowUpDate: null,
  });

  // 0 days elapsed -> CHAT_ONLY
  const res0 = evaluateTopicFollowUpMode(base, base.getTime());
  assert.equal(res0.mode, "CHAT_ONLY");
  assert.equal(res0.nextFollowUpDate, new Date(base.getTime() + 14 * dayMs).toISOString());

  // 13 days elapsed -> CHAT_ONLY
  const res13 = evaluateTopicFollowUpMode(base, base.getTime() + 13 * dayMs);
  assert.equal(res13.mode, "CHAT_ONLY");

  // Exactly 14 days elapsed -> FOLLOW_UP
  assert.deepEqual(evaluateTopicFollowUpMode(base, base.getTime() + 14 * dayMs), {
    mode: "FOLLOW_UP",
    nextFollowUpDate: null,
  });

  // 20 days elapsed -> FOLLOW_UP
  assert.deepEqual(evaluateTopicFollowUpMode(base, base.getTime() + 20 * dayMs), {
    mode: "FOLLOW_UP",
    nextFollowUpDate: null,
  });
});

test("buildFollowUpActivityContext: includes checked-off activities in TH and EN", () => {
  const ctxTh = buildFollowUpActivityContext(
    [
      { activityKey: "brisk_walk", nameTh: "เดินเร็วหรือวิ่งเบา ๆ", nameEn: "Brisk walk", checkedDays: 4 },
    ],
    "th"
  );
  assert.ok(ctxTh.includes("เดินเร็วหรือวิ่งเบา ๆ"));
  assert.ok(ctxTh.includes("4 วัน"));

  const ctxEn = buildFollowUpActivityContext(
    [
      { activityKey: "brisk_walk", nameTh: "เดินเร็วหรือวิ่งเบา ๆ", nameEn: "Brisk walk", checkedDays: 4 },
    ],
    "en"
  );
  assert.ok(ctxEn.includes("Brisk walk"));
  assert.ok(ctxEn.includes("4 day"));
});
