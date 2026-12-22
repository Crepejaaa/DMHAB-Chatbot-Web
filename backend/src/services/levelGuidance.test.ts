import test from "node:test";
import assert from "node:assert/strict";
import {
  buildLevelGuidance,
  generateChatResponse,
  hasCrisisSignal,
} from "./groqService";

test("R3: buildLevelGuidance returns distinct guidance for levels 1, 2, and 3 with universal guardrails", () => {
  const g1 = buildLevelGuidance(1);
  const g2 = buildLevelGuidance(2);
  const g3 = buildLevelGuidance(3);

  assert.notEqual(g1, g2);
  assert.notEqual(g2, g3);
  assert.notEqual(g1, g3);

  for (const g of [g1, g2, g3]) {
    assert.ok(g.includes("LEVEL GUIDANCE (ใช้กำหนดวิธีพูดเท่านั้น):"));
    assert.ok(g.includes("ห้ามบอกผู้ใช้ว่าอยู่ระดับใด"));
    assert.ok(g.includes("PHQ-A"));
    assert.ok(g.includes("DASS-21"));
    assert.ok(g.includes("ห้ามวินิจฉัยโรค ห้ามแนะนำยา"));
    assert.ok(g.includes("1323"));
  }

  assert.ok(g1.includes("พูดตามจังหวะปกติ"));
  assert.ok(g2.includes("ช้าลงเล็กน้อย"));
  assert.ok(g3.includes("ไม่เกิน 1 ครั้งต่อการสนทนา"));
  assert.ok(g3.includes("ห้ามใส่ชื่อสถานที่หรือเบอร์โทรใด ๆ"));
});

test("R3: generateChatResponse injects matching level guidance into system prompt and preserves follow-up context", async () => {
  const capturedSystems: string[] = [];
  const mockRunner = async (
    messages: { role: "system" | "user" | "assistant"; content: string }[]
  ) => {
    capturedSystems.push(messages[0]?.content || "");
    return JSON.stringify({
      reply_message: "น้องมุกรับฟังอยู่นะคะ",
      assessment_status: "IN_PROGRESS",
      severity_level: "MILD",
      suggested_category: "STRESS",
      ready_for_scale: false,
    });
  };

  const followUpContext = "# FOLLOW_UP CONTEXT\n- เคยติ๊กกิจกรรมฝึกหายใจ 3 วัน";
  for (const level of [1, 2, 3] as const) {
    const combined = [followUpContext, buildLevelGuidance(level)].join("\n\n");
    await generateChatResponse(
      [{ role: "user", content: "ช่วงนี้เหนื่อยมากเลย" }],
      "work",
      "th",
      combined,
      mockRunner
    );
  }

  assert.equal(capturedSystems.length, 3);
  assert.ok(capturedSystems[0].includes("พูดตามจังหวะปกติ"));
  assert.ok(capturedSystems[1].includes("ช้าลงเล็กน้อย"));
  assert.ok(capturedSystems[2].includes("ไม่เกิน 1 ครั้งต่อการสนทนา"));
  for (const sys of capturedSystems) {
    assert.ok(sys.includes(followUpContext), "Follow-up context must not be overwritten");
  }
});

test("R3: crisis signal detection remains active and independent of level 1/2/3", async () => {
  assert.equal(hasCrisisSignal("อยากตาย ไม่อยากมีชีวิตแล้ว"), true);
  for (const level of [1, 2, 3] as const) {
    const guidance = buildLevelGuidance(level);
    assert.ok(
      guidance.includes("กฎความปลอดภัยและสายด่วน 1323 เดิมมาก่อนกฎนี้เสมอ"),
      `Level ${level} must keep crisis priority`
    );
  }
});

test("R21: detects 5 new sourced crisis keywords and excludes วิธีตายตัว", () => {
  assert.equal(hasCrisisSignal("บางทีค้นหาวิธีตายในเน็ต"), true);
  assert.equal(hasCrisisSignal("บางทีคิดว่าตายไปจะดีกว่า"), true);
  assert.equal(hasCrisisSignal("รู้สึกว่าตายไปเสียจะดีกว่า"), true);
  assert.equal(hasCrisisSignal("เคยคิดอยากทำให้ตัวเองตาย"), true);
  assert.equal(hasCrisisSignal("อยากทำให้ตัวเองบาดเจ็บ"), true);

  assert.equal(hasCrisisSignal("เรื่องนี้ไม่มีวิธีตายตัวหรอก"), false);
  assert.equal(hasCrisisSignal("ไม่มีวิธีตายตัว แต่บางทีก็อยากตาย"), true);
  assert.equal(hasCrisisSignal("อยากตาย"), true);
});
