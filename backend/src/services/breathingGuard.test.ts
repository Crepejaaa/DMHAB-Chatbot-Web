import test from "node:test";
import assert from "node:assert/strict";
import { getActivityByKey } from "../data/activities";
import { BREATHING_RULE_EN, BREATHING_RULE_TH } from "./groqService";
import { mentionsUnsourcedBreathing } from "./breathingGuard";

test("R26: mentionsUnsourcedBreathing detects 4-7-8 variants and box breathing while allowing DMH counts", () => {
  assert.equal(mentionsUnsourcedBreathing("ลองหายใจแบบ 4-7-8 ดูค่ะ"), true);
  assert.equal(mentionsUnsourcedBreathing("ลองทำการหายใจลึก 4\u20117\u20118 ดูค่ะ"), true);
  assert.equal(mentionsUnsourcedBreathing("Try box breathing"), true);
  assert.equal(
    mentionsUnsourcedBreathing("หายใจเข้า นับ 1–4 กลั้นไว้ 1–2 วินาที แล้วหายใจออก นับ 1–6"),
    false
  );
  assert.equal(mentionsUnsourcedBreathing(""), false);
});

test("R26: BREATHING_RULE_TH and BREATHING_RULE_EN include verbatim deep_breathing howTo from activities.ts", () => {
  const deepBreathing = getActivityByKey("deep_breathing");
  assert.ok(deepBreathing);
  assert.ok(BREATHING_RULE_TH.includes(deepBreathing.howToTh));
  assert.ok(BREATHING_RULE_EN.includes(deepBreathing.howToEn));
});
