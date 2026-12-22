import test from "node:test";
import assert from "node:assert/strict";
import { aggregateAssessmentStats } from "./adminStatsService";

test("R33: aggregateAssessmentStats classifies DASS-21, PHQ-A with self-harm risk, legacy, and unparseable rows", () => {
  const rows = [
    {
      interpretation:
        "DASS-21 | ภาวะซึมเศร้า: ปานกลาง | ภาวะวิตกกังวล: เล็กน้อย | ความเครียด: ปกติ",
      totalScore: 22,
    },
    {
      interpretation:
        "PHQ-A | มีภาวะซึมเศร้าปานกลาง (พบความเสี่ยงทำร้ายตนเอง)",
      totalScore: 10,
    },
    {
      interpretation: "ไม่มีอาการซึมเศร้า (9Q ปกติ)",
      totalScore: 3,
    },
    {
      interpretation: "DASS-21 | corrupted format without levels",
      totalScore: 10,
    },
  ];

  const stats = aggregateAssessmentStats(rows);

  assert.equal(stats.assessmentsCompleted, 4);
  assert.deepEqual(stats.dass21, {
    total: 1,
    depression: {
      normal: 0,
      mild: 0,
      moderate: 1,
      severe: 0,
      extremelySevere: 0,
    },
  });
  assert.deepEqual(stats.phqa, {
    total: 1,
    levels: {
      none: 0,
      mild: 0,
      moderate: 1,
      moderatelySevere: 0,
      severe: 0,
    },
    selfHarmRisk: 1,
  });
  assert.equal(stats.legacyCount, 1);
  assert.equal(stats.unparseableCount, 1);
});
