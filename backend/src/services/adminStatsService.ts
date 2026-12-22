import { parseTestResultInterpretation } from "./assessmentParser";

export interface TestResultStatRow {
  interpretation: string;
  totalScore: number;
}

export interface AdminAssessmentStats {
  assessmentsCompleted: number;
  dass21: {
    total: number;
    depression: {
      normal: number;
      mild: number;
      moderate: number;
      severe: number;
      extremelySevere: number;
    };
  };
  phqa: {
    total: number;
    levels: {
      none: number;
      mild: number;
      moderate: number;
      moderatelySevere: number;
      severe: number;
    };
    selfHarmRisk: number;
  };
  legacyCount: number;
  unparseableCount: number;
}

const DASS_SEVERITY_KEYS = [
  "normal",
  "mild",
  "moderate",
  "severe",
  "extremelySevere",
] as const;

const PHQA_LEVEL_KEYS = [
  "none",
  "mild",
  "moderate",
  "moderatelySevere",
  "severe",
] as const;

export const aggregateAssessmentStats = (
  rows: ReadonlyArray<TestResultStatRow>
): AdminAssessmentStats => {
  const stats: AdminAssessmentStats = {
    assessmentsCompleted: rows.length,
    dass21: {
      total: 0,
      depression: {
        normal: 0,
        mild: 0,
        moderate: 0,
        severe: 0,
        extremelySevere: 0,
      },
    },
    phqa: {
      total: 0,
      levels: {
        none: 0,
        mild: 0,
        moderate: 0,
        moderatelySevere: 0,
        severe: 0,
      },
      selfHarmRisk: 0,
    },
    legacyCount: 0,
    unparseableCount: 0,
  };

  for (const row of rows) {
    const parsed = parseTestResultInterpretation(row.interpretation, row.totalScore);
    if (parsed.kind === "DASS21") {
      stats.dass21.total += 1;
      const key = DASS_SEVERITY_KEYS[parsed.depressionSeverity];
      stats.dass21.depression[key] += 1;
    } else if (parsed.kind === "PHQA") {
      stats.phqa.total += 1;
      const key = PHQA_LEVEL_KEYS[parsed.phqaLevel - 1];
      stats.phqa.levels[key] += 1;
      if (parsed.suicideRisk) {
        stats.phqa.selfHarmRisk += 1;
      }
    } else if (parsed.kind === "LEGACY_UNCOUNTABLE") {
      stats.legacyCount += 1;
    } else {
      stats.unparseableCount += 1;
    }
  }

  return stats;
};
