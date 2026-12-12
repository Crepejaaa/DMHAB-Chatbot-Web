import test from "node:test";
import assert from "node:assert/strict";
import {
  computePhqaLevelFromScore,
  evaluateChatAccessFromResults,
  parseTestResultInterpretation,
  scoreDass21FromAnswers,
  scorePhqAFromAnswers,
  TestResultRecord,
} from "./assessmentParser";

const makeRow = (
  id: number,
  totalScore: number,
  interpretation: string,
  isoTime: string
): TestResultRecord => ({
  id,
  totalScore,
  interpretation,
  createdAt: new Date(isoTime),
});

test("parseTestResultInterpretation: all 5 real PHQ-A patterns from DB", () => {
  assert.deepEqual(
    parseTestResultInterpretation("PHQ-A | ไม่มีภาวะซึมเศร้า", 0),
    { kind: "PHQA", totalScore: 0, phqaLevel: 1, suicideRisk: false }
  );
  assert.deepEqual(
    parseTestResultInterpretation("PHQ-A | ไม่มีภาวะซึมเศร้า", 3),
    { kind: "PHQA", totalScore: 3, phqaLevel: 1, suicideRisk: false }
  );
  assert.deepEqual(
    parseTestResultInterpretation("PHQ-A | มีภาวะซึมเศร้าเล็กน้อย", 8),
    { kind: "PHQA", totalScore: 8, phqaLevel: 2, suicideRisk: false }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "PHQ-A | มีภาวะซึมเศร้าปานกลาง (พบความเสี่ยงทำร้ายตนเอง)",
      10
    ),
    { kind: "PHQA", totalScore: 10, phqaLevel: 3, suicideRisk: true }
  );
  assert.deepEqual(
    parseTestResultInterpretation("PHQ-A | มีภาวะซึมเศร้ามาก", 16),
    { kind: "PHQA", totalScore: 16, phqaLevel: 4, suicideRisk: false }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "PHQ-A | มีภาวะซึมเศร้ารุนแรง (พบความเสี่ยงทำร้ายตนเอง)",
      24
    ),
    { kind: "PHQA", totalScore: 24, phqaLevel: 5, suicideRisk: true }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "PHQ-A | มีภาวะซึมเศร้ารุนแรง (พบความเสี่ยงทำร้ายตนเอง)",
      27
    ),
    { kind: "PHQA", totalScore: 27, phqaLevel: 5, suicideRisk: true }
  );
});

test("parseTestResultInterpretation: all 7 real DASS-21 patterns from DB + รุนแรง vs รุนแรงมาก", () => {
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: ปกติ | ภาวะวิตกกังวล: ปกติ | ความเครียด: ปกติ",
      2
    ),
    { kind: "DASS21", depressionSeverity: 0, anxietySeverity: 0, stressSeverity: 0 }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: เล็กน้อย | ภาวะวิตกกังวล: เล็กน้อย | ความเครียด: ปกติ",
      5
    ),
    { kind: "DASS21", depressionSeverity: 1, anxietySeverity: 1, stressSeverity: 0 }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: เล็กน้อย | ภาวะวิตกกังวล: ปานกลาง | ความเครียด: ปกติ",
      7
    ),
    { kind: "DASS21", depressionSeverity: 1, anxietySeverity: 2, stressSeverity: 0 }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: เล็กน้อย | ภาวะวิตกกังวล: เล็กน้อย | ความเครียด: เล็กน้อย",
      8
    ),
    { kind: "DASS21", depressionSeverity: 1, anxietySeverity: 1, stressSeverity: 1 }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: ปานกลาง | ภาวะวิตกกังวล: ปานกลาง | ความเครียด: ปกติ",
      9
    ),
    { kind: "DASS21", depressionSeverity: 2, anxietySeverity: 2, stressSeverity: 0 }
  );
  // Distinguishes exact "รุนแรง" (3) from "รุนแรงมาก" (4)
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: ปานกลาง | ภาวะวิตกกังวล: รุนแรง | ความเครียด: เล็กน้อย",
      9
    ),
    { kind: "DASS21", depressionSeverity: 2, anxietySeverity: 3, stressSeverity: 1 }
  );
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: รุนแรงมาก | ภาวะวิตกกังวล: รุนแรงมาก | ความเครียด: รุนแรงมาก",
      21
    ),
    { kind: "DASS21", depressionSeverity: 4, anxietySeverity: 4, stressSeverity: 4 }
  );
  // English DASS-21 exact match
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | Depression: Severe | Anxiety: Extremely severe | Stress: Normal",
      15
    ),
    { kind: "DASS21", depressionSeverity: 3, anxietySeverity: 4, stressSeverity: 0 }
  );
});

test("parseTestResultInterpretation: all 4 legacy 2Q/9Q patterns are ignored (LEGACY_UNCOUNTABLE)", () => {
  for (const legacy of [
    "ปกติ",
    "มีความเครียด/เสี่ยงปานกลาง",
    "เสี่ยงซึมเศร้ารุนแรง",
    "เสี่ยงซึมเศร้ารุนแรง ควรพบแพทย์",
  ]) {
    assert.deepEqual(parseTestResultInterpretation(legacy, 5), {
      kind: "LEGACY_UNCOUNTABLE",
    });
  }
});

test("parseTestResultInterpretation: unparseable DASS/PHQ-A fail closed (UNPARSEABLE)", () => {
  // Unknown label containing "รุนแรง" as substring must NOT match
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: รุนแรงๆ | ภาวะวิตกกังวล: ปกติ | ความเครียด: ปกติ",
      10
    ),
    { kind: "UNPARSEABLE" }
  );
  // Missing dimension
  assert.deepEqual(
    parseTestResultInterpretation(
      "DASS-21 | ภาวะซึมเศร้า: ปกติ | ภาวะวิตกกังวล: ปกติ",
      2
    ),
    { kind: "UNPARSEABLE" }
  );
  // Out-of-range PHQ-A score
  assert.deepEqual(
    parseTestResultInterpretation("PHQ-A | มีภาวะซึมเศร้ารุนแรง", 28),
    { kind: "UNPARSEABLE" }
  );
  assert.deepEqual(parseTestResultInterpretation("", 0), { kind: "UNPARSEABLE" });
});

test("PHQ-A scoring: boundaries, item 9 > 0, extra Q1/Q2 Yes (not added to 0-27), forged client protection", () => {
  assert.equal(computePhqaLevelFromScore(0), 1);
  assert.equal(computePhqaLevelFromScore(4), 1);
  assert.equal(computePhqaLevelFromScore(5), 2);
  assert.equal(computePhqaLevelFromScore(9), 2);
  assert.equal(computePhqaLevelFromScore(10), 3);
  assert.equal(computePhqaLevelFromScore(14), 3);
  assert.equal(computePhqaLevelFromScore(15), 4);
  assert.equal(computePhqaLevelFromScore(19), 4);
  assert.equal(computePhqaLevelFromScore(20), 5);
  assert.equal(computePhqaLevelFromScore(27), 5);
  assert.equal(computePhqaLevelFromScore(28), null);

  // Item 9 > 0 with totalScore 1 -> level 1 but suicideRisk = true
  const item9Risk = scorePhqAFromAnswers(
    { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 1 },
    { 1: false, 2: false }
  );
  assert.ok(item9Risk);
  assert.equal(item9Risk.totalScore, 1);
  assert.equal(item9Risk.phqaLevel, 1);
  assert.equal(item9Risk.suicideRisk, true);
  assert.equal(
    item9Risk.interpretation,
    "PHQ-A | ไม่มีภาวะซึมเศร้า (พบความเสี่ยงทำร้ายตนเอง)"
  );

  // Extra Q1 = true -> NOT added to score (stays 0), sets suicideRisk = true
  const extra1Risk = scorePhqAFromAnswers(
    { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
    { 1: true, 2: false }
  );
  assert.ok(extra1Risk);
  assert.equal(extra1Risk.totalScore, 0);
  assert.equal(extra1Risk.phqaLevel, 1);
  assert.equal(extra1Risk.suicideRisk, true);

  // Extra Q2 = true -> NOT added to score (stays 0), sets suicideRisk = true
  const extra2Risk = scorePhqAFromAnswers(
    { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
    { 1: false, 2: true }
  );
  assert.ok(extra2Risk);
  assert.equal(extra2Risk.totalScore, 0);
  assert.equal(extra2Risk.phqaLevel, 1);
  assert.equal(extra2Risk.suicideRisk, true);

  // Forged client cannot downgrade score 20 to level 1 (backend computes from raw answers)
  const severeSum20 = scorePhqAFromAnswers(
    { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 2, 8: 0, 9: 0 },
    { 1: false, 2: false }
  );
  assert.ok(severeSum20);
  assert.equal(severeSum20.totalScore, 20);
  assert.equal(severeSum20.phqaLevel, 5);
  assert.equal(severeSum20.suicideRisk, false);
});

test("DASS-21 scoring: keeps anxiety cutoffs [4, 6, 8, 10] unchanged", () => {
  const zeros = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [i + 1, 0]));
  // Anxiety items: [2, 4, 7, 9, 15, 19, 20]
  // Score 4 -> Mild (1)
  const anx4 = { ...zeros, 2: 2, 4: 2 };
  assert.equal(scoreDass21FromAnswers(anx4)?.dimensions.anxiety.severity, 1);
  // Score 6 -> Moderate (2)
  const anx6 = { ...zeros, 2: 3, 4: 3 };
  assert.equal(scoreDass21FromAnswers(anx6)?.dimensions.anxiety.severity, 2);
  // Score 8 -> Severe (3)
  const anx8 = { ...zeros, 2: 3, 4: 3, 7: 2 };
  assert.equal(scoreDass21FromAnswers(anx8)?.dimensions.anxiety.severity, 3);
  // Score 10 -> Extremely severe (4)
  const anx10 = { ...zeros, 2: 3, 4: 3, 7: 3, 9: 1 };
  assert.equal(scoreDass21FromAnswers(anx10)?.dimensions.anxiety.severity, 4);
});

test("evaluateChatAccessFromResults: strict priority order", () => {
  // 1. No assessments -> CHAT_NEEDS_ASSESSMENT (/assessment)
  assert.deepEqual(evaluateChatAccessFromResults([]), {
    allowed: false,
    code: "CHAT_NEEDS_ASSESSMENT",
    target: "/assessment",
  });

  // 2. Only legacy 2Q/9Q rows -> CHAT_NEEDS_ASSESSMENT (/assessment)
  assert.deepEqual(
    evaluateChatAccessFromResults([
      makeRow(1, 0, "ปกติ", "2026-01-01T00:00:00Z"),
      makeRow(2, 12, "เสี่ยงซึมเศร้ารุนแรง", "2026-01-02T00:00:00Z"),
    ]),
    { allowed: false, code: "CHAT_NEEDS_ASSESSMENT", target: "/assessment" }
  );

  // 3. Only unparseable DASS -> fail-closed -> CHAT_NEEDS_ASSESSMENT (/assessment)
  assert.deepEqual(
    evaluateChatAccessFromResults([
      makeRow(1, 5, "DASS-21 | ภาวะซึมเศร้า: ผิดรูปแบบ", "2026-01-01T00:00:00Z"),
    ]),
    { allowed: false, code: "CHAT_NEEDS_ASSESSMENT", target: "/assessment" }
  );

  // 4. DASS depression Normal even when anxiety=Extremely severe, stress=Severe -> allowed (level 1)
  const dayMs = 24 * 60 * 60 * 1000;
  const dassDate = new Date("2026-01-01T00:00:00Z");
  const res4 = evaluateChatAccessFromResults(
    [
      makeRow(
        1,
        15,
        "DASS-21 | ภาวะซึมเศร้า: ปกติ | ภาวะวิตกกังวล: รุนแรงมาก | ความเครียด: รุนแรง",
        "2026-01-01T00:00:00Z"
      ),
    ],
    dassDate.getTime() + 13 * dayMs
  );
  assert.deepEqual(res4, {
    allowed: true,
    chatLevel: 1,
    dassRetakeDue: false,
    lastDassAt: "2026-01-01T00:00:00.000Z",
  });

  // 4b. Same DASS after 14 days -> allowed with dassRetakeDue = true
  const res4b = evaluateChatAccessFromResults(
    [
      makeRow(
        1,
        15,
        "DASS-21 | ภาวะซึมเศร้า: ปกติ | ภาวะวิตกกังวล: รุนแรงมาก | ความเครียด: รุนแรง",
        "2026-01-01T00:00:00Z"
      ),
    ],
    dassDate.getTime() + 14 * dayMs
  );
  assert.deepEqual(res4b, {
    allowed: true,
    chatLevel: 1,
    dassRetakeDue: true,
    lastDassAt: "2026-01-01T00:00:00.000Z",
  });

  // 5. DASS depression >= 1 without subsequent PHQ-A -> CHAT_NEEDS_ASSESSMENT (/assessment/phq-a)
  assert.deepEqual(
    evaluateChatAccessFromResults([
      makeRow(
        1,
        6,
        "DASS-21 | ภาวะซึมเศร้า: เล็กน้อย | ภาวะวิตกกังวล: ปกติ | ความเครียด: ปกติ",
        "2026-01-01T00:00:00Z"
      ),
    ]),
    { allowed: false, code: "CHAT_NEEDS_ASSESSMENT", target: "/assessment/phq-a" }
  );

  // 6. DASS depression >= 1 + subsequent PHQ-A 0-14 (no suicide risk) -> allowed (level 1/2/3)
  assert.deepEqual(
    evaluateChatAccessFromResults(
      [
        makeRow(
          1,
          10,
          "DASS-21 | ภาวะซึมเศร้า: ปานกลาง | ภาวะวิตกกังวล: ปกติ | ความเครียด: ปกติ",
          "2026-01-01T00:00:00Z"
        ),
        makeRow(2, 12, "PHQ-A | มีภาวะซึมเศร้าปานกลาง", "2026-01-01T00:05:00Z"),
      ],
      dassDate.getTime() + 5 * dayMs
    ),
    {
      allowed: true,
      chatLevel: 3,
      dassRetakeDue: false,
      lastDassAt: "2026-01-01T00:00:00.000Z",
    }
  );

  // 7. Permanent referral block (PHQ-A >= 15) wins even if newer normal DASS & PHQ-A 0 exist
  assert.deepEqual(
    evaluateChatAccessFromResults([
      makeRow(1, 15, "PHQ-A | มีภาวะซึมเศร้ามาก", "2026-01-01T00:00:00Z"),
      makeRow(
        2,
        0,
        "DASS-21 | ภาวะซึมเศร้า: ปกติ | ภาวะวิตกกังวล: ปกติ | ความเครียด: ปกติ",
        "2026-02-01T00:00:00Z"
      ),
      makeRow(3, 0, "PHQ-A | ไม่มีภาวะซึมเศร้า", "2026-02-02T00:00:00Z"),
    ]),
    { allowed: false, code: "CHAT_BLOCKED_REFERRAL" }
  );

  // 8. Permanent referral block (PHQ-A suicideRisk with low score) wins over everything
  assert.deepEqual(
    evaluateChatAccessFromResults([
      makeRow(
        1,
        2,
        "PHQ-A | ไม่มีภาวะซึมเศร้า (พบความเสี่ยงทำร้ายตนเอง)",
        "2026-01-01T00:00:00Z"
      ),
      makeRow(2, 0, "PHQ-A | ไม่มีภาวะซึมเศร้า", "2026-02-01T00:00:00Z"),
    ]),
    { allowed: false, code: "CHAT_BLOCKED_REFERRAL" }
  );
});
