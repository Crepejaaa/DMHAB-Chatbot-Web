export type DassSeverity = 0 | 1 | 2 | 3 | 4;
export type PhqaLevel = 1 | 2 | 3 | 4 | 5;

export type ParsedTestResult =
  | {
      kind: "PHQA";
      totalScore: number;
      phqaLevel: PhqaLevel;
      suicideRisk: boolean;
    }
  | {
      kind: "DASS21";
      depressionSeverity: DassSeverity;
      anxietySeverity: DassSeverity;
      stressSeverity: DassSeverity;
    }
  | {
      kind: "LEGACY_UNCOUNTABLE";
    }
  | {
      kind: "UNPARSEABLE";
    };

export interface TestResultRecord {
  id: number;
  totalScore: number;
  interpretation: string;
  createdAt: Date;
}

export type ChatAccessResult =
  | {
      allowed: true;
      chatLevel: 1 | 2 | 3;
      dassRetakeDue?: boolean;
      lastDassAt?: string | null;
    }
  | {
      allowed: false;
      code: "CHAT_BLOCKED_REFERRAL";
    }
  | {
      allowed: false;
      code: "CHAT_NEEDS_ASSESSMENT";
      target: "/assessment" | "/assessment/phq-a";
    };

export const DASS_RETAKE_DAYS = 14;
const DASS_RETAKE_MS = DASS_RETAKE_DAYS * 24 * 60 * 60 * 1000;

// Exact-match severity label lookup (NEVER use .includes() because "รุนแรง" is a substring of "รุนแรงมาก")
const DASS_SEVERITY_LABEL_MAP: Readonly<Record<string, DassSeverity>> = {
  "ปกติ": 0,
  "เล็กน้อย": 1,
  "ปานกลาง": 2,
  "รุนแรง": 3,
  "รุนแรงมาก": 4,
  "normal": 0,
  "mild": 1,
  "moderate": 2,
  "severe": 3,
  "extremely severe": 4,
};

const DASS_SEVERITY_TH_LABELS: readonly string[] = [
  "ปกติ",
  "เล็กน้อย",
  "ปานกลาง",
  "รุนแรง",
  "รุนแรงมาก",
];

const PHQA_LEVEL_TH_LABELS: Readonly<Record<PhqaLevel, string>> = {
  1: "ไม่มีภาวะซึมเศร้า",
  2: "มีภาวะซึมเศร้าเล็กน้อย",
  3: "มีภาวะซึมเศร้าปานกลาง",
  4: "มีภาวะซึมเศร้ามาก",
  5: "มีภาวะซึมเศร้ารุนแรง",
};

const DASS_DIMENSION_ITEMS = {
  depression: [3, 5, 10, 13, 16, 17, 21] as const,
  anxiety: [2, 4, 7, 9, 15, 19, 20] as const,
  stress: [1, 6, 8, 11, 12, 14, 18] as const,
};

// DASS-21 raw score cutoffs (anxiety cutoffs [4, 6, 8, 10] preserved unchanged)
const DASS_DIMENSION_CUTOFFS = {
  depression: [5, 7, 11, 14] as const,
  anxiety: [4, 6, 8, 10] as const,
  stress: [8, 10, 13, 17] as const,
};

const SUICIDE_RISK_SUFFIX_TH = "(พบความเสี่ยงทำร้ายตนเอง)";
const SUICIDE_RISK_SUFFIX_EN = "(self-harm risk detected)";

export const computePhqaLevelFromScore = (score: number): PhqaLevel | null => {
  if (!Number.isInteger(score) || score < 0 || score > 27) {
    return null;
  }
  if (score >= 20) return 5;
  if (score >= 15) return 4;
  if (score >= 10) return 3;
  if (score >= 5) return 2;
  return 1;
};

/**
 * Pure read-only parser for existing and new TestResult rows.
 * Uses exact-match label lookup for DASS-21 severity (never .includes()).
 * Unparseable DASS-21/PHQ-A rows fail closed (UNPARSEABLE -> not counted as valid).
 * Legacy 2Q/9Q rows return LEGACY_UNCOUNTABLE (ignored).
 */
export const parseTestResultInterpretation = (
  interpretation: string | null | undefined,
  totalScore: number
): ParsedTestResult => {
  if (typeof interpretation !== "string") {
    return { kind: "UNPARSEABLE" };
  }

  const trimmed = interpretation.trim();
  if (!trimmed) {
    return { kind: "UNPARSEABLE" };
  }

  // 1. PHQ-A
  if (/^PHQ-A\b/i.test(trimmed)) {
    const phqaLevel = computePhqaLevelFromScore(totalScore);
    if (phqaLevel === null) {
      return { kind: "UNPARSEABLE" };
    }
    const lower = trimmed.toLowerCase();
    const suicideRisk =
      trimmed.includes(SUICIDE_RISK_SUFFIX_TH) ||
      lower.includes(SUICIDE_RISK_SUFFIX_EN);

    return {
      kind: "PHQA",
      totalScore,
      phqaLevel,
      suicideRisk,
    };
  }

  // 2. DASS-21
  if (/^DASS(-21)?\b/i.test(trimmed)) {
    const segments = trimmed.split("|").map((s) => s.trim());
    let depressionSeverity: DassSeverity | undefined;
    let anxietySeverity: DassSeverity | undefined;
    let stressSeverity: DassSeverity | undefined;

    for (let i = 1; i < segments.length; i++) {
      const seg = segments[i];
      const colonIdx = seg.indexOf(":");
      if (colonIdx === -1) {
        return { kind: "UNPARSEABLE" };
      }
      const rawKey = seg.slice(0, colonIdx).trim().toLowerCase();
      const rawVal = seg.slice(colonIdx + 1).trim().toLowerCase();

      const matchedSeverity = DASS_SEVERITY_LABEL_MAP[rawVal];
      if (matchedSeverity === undefined) {
        return { kind: "UNPARSEABLE" };
      }

      if (rawKey === "ภาวะซึมเศร้า" || rawKey === "depression") {
        depressionSeverity = matchedSeverity;
      } else if (rawKey === "ภาวะวิตกกังวล" || rawKey === "anxiety") {
        anxietySeverity = matchedSeverity;
      } else if (rawKey === "ความเครียด" || rawKey === "stress") {
        stressSeverity = matchedSeverity;
      } else {
        return { kind: "UNPARSEABLE" };
      }
    }

    if (
      depressionSeverity === undefined ||
      anxietySeverity === undefined ||
      stressSeverity === undefined
    ) {
      return { kind: "UNPARSEABLE" };
    }

    return {
      kind: "DASS21",
      depressionSeverity,
      anxietySeverity,
      stressSeverity,
    };
  }

  // 3. Legacy 2Q/9Q or other unrecognized non-DASS/non-PHQ-A strings
  return { kind: "LEGACY_UNCOUNTABLE" };
};

const extractNumberAnswer = (
  answers: unknown,
  questionNumber: number
): number | null => {
  if (!answers || typeof answers !== "object") return null;
  const raw = Array.isArray(answers)
    ? answers[questionNumber - 1]
    : (answers as Record<string, unknown>)[String(questionNumber)];
  if (typeof raw !== "number" || !Number.isInteger(raw) || raw < 0 || raw > 3) {
    return null;
  }
  return raw;
};

const extractBooleanExtra = (
  extraAnswers: unknown,
  questionNumber: number
): boolean | null => {
  if (!extraAnswers || typeof extraAnswers !== "object") return null;
  const raw = Array.isArray(extraAnswers)
    ? extraAnswers[questionNumber - 1]
    : (extraAnswers as Record<string, unknown>)[String(questionNumber)];
  if (typeof raw === "boolean") return raw;
  return null;
};

const computeDassSeverity = (
  cutoffs: readonly number[],
  score: number
): DassSeverity => {
  return cutoffs.filter((min) => score >= min).length as DassSeverity;
};

export interface Dass21ScoreOutput {
  totalScore: number;
  interpretation: string;
  dimensions: {
    depression: { score: number; severity: DassSeverity };
    anxiety: { score: number; severity: DassSeverity };
    stress: { score: number; severity: DassSeverity };
  };
}

/**
 * Pure server-side DASS-21 scoring from raw 21 item answers (0..3).
 * Produces canonical Thai interpretation string compatible with TestResult.
 */
export const scoreDass21FromAnswers = (
  answers: unknown
): Dass21ScoreOutput | null => {
  const values: Record<number, number> = {};
  for (let i = 1; i <= 21; i++) {
    const v = extractNumberAnswer(answers, i);
    if (v === null) return null;
    values[i] = v;
  }

  const depScore = DASS_DIMENSION_ITEMS.depression.reduce((s, id) => s + values[id], 0);
  const anxScore = DASS_DIMENSION_ITEMS.anxiety.reduce((s, id) => s + values[id], 0);
  const strScore = DASS_DIMENSION_ITEMS.stress.reduce((s, id) => s + values[id], 0);

  const depSev = computeDassSeverity(DASS_DIMENSION_CUTOFFS.depression, depScore);
  const anxSev = computeDassSeverity(DASS_DIMENSION_CUTOFFS.anxiety, anxScore);
  const strSev = computeDassSeverity(DASS_DIMENSION_CUTOFFS.stress, strScore);

  const totalScore = Math.max(depScore, anxScore, strScore);
  const interpretation =
    `DASS-21 | ภาวะซึมเศร้า: ${DASS_SEVERITY_TH_LABELS[depSev]} | ` +
    `ภาวะวิตกกังวล: ${DASS_SEVERITY_TH_LABELS[anxSev]} | ` +
    `ความเครียด: ${DASS_SEVERITY_TH_LABELS[strSev]}`;

  return {
    totalScore,
    interpretation,
    dimensions: {
      depression: { score: depScore, severity: depSev },
      anxiety: { score: anxScore, severity: anxSev },
      stress: { score: strScore, severity: strSev },
    },
  };
};

export interface PhqaScoreOutput {
  totalScore: number;
  phqaLevel: PhqaLevel;
  suicideRisk: boolean;
  interpretation: string;
}

/**
 * Pure server-side PHQ-A scoring from raw 9 item answers (0..3) + 2 optional extra Yes/No questions.
 * The 2 extra questions are NOT added to the 0..27 totalScore; answering Yes to either sets suicideRisk = true.
 */
export const scorePhqAFromAnswers = (
  answers: unknown,
  extraAnswers?: unknown
): PhqaScoreOutput | null => {
  const values: Record<number, number> = {};
  let totalScore = 0;
  for (let i = 1; i <= 9; i++) {
    const v = extractNumberAnswer(answers, i);
    if (v === null) return null;
    values[i] = v;
    totalScore += v;
  }

  let extra1 = false;
  let extra2 = false;
  if (extraAnswers !== undefined && extraAnswers !== null) {
    const e1 = extractBooleanExtra(extraAnswers, 1);
    const e2 = extractBooleanExtra(extraAnswers, 2);
    if (e1 === null || e2 === null) {
      return null;
    }
    extra1 = e1;
    extra2 = e2;
  }

  const phqaLevel = computePhqaLevelFromScore(totalScore);
  if (phqaLevel === null) return null;

  const suicideRisk = values[9] > 0 || extra1 || extra2;
  const interpretation = `PHQ-A | ${PHQA_LEVEL_TH_LABELS[phqaLevel]}${
    suicideRisk ? ` ${SUICIDE_RISK_SUFFIX_TH}` : ""
  }`;

  return {
    totalScore,
    phqaLevel,
    suicideRisk,
    interpretation,
  };
};

const compareRecordsChronologically = (
  a: TestResultRecord,
  b: TestResultRecord
): number => {
  const timeDiff = a.createdAt.getTime() - b.createdAt.getTime();
  if (timeDiff !== 0) return timeDiff;
  return a.id - b.id;
};

/**
 * Pure access decision function with strict short-circuit priority:
 * 1. Permanent referral block: ANY PHQ-A ever with phqaLevel >= 4 OR suicideRisk -> CHAT_BLOCKED_REFERRAL
 * 2. No countable DASS-21 or PHQ-A -> CHAT_NEEDS_ASSESSMENT (/assessment)
 * 3. Latest DASS-21 has depressionSeverity >= 1 and no PHQ-A after it -> CHAT_NEEDS_ASSESSMENT (/assessment/phq-a)
 * 4. Allowed (level 1/2/3)
 */
export const evaluateChatAccessFromResults = (
  results: readonly TestResultRecord[],
  nowMs: number = Date.now()
): ChatAccessResult => {
  const sorted = [...results].sort(compareRecordsChronologically);

  let hasCountableAssessment = false;
  let latestDass: {
    record: TestResultRecord;
    parsed: Extract<ParsedTestResult, { kind: "DASS21" }>;
  } | null = null;
  let latestPhqa: {
    record: TestResultRecord;
    parsed: Extract<ParsedTestResult, { kind: "PHQA" }>;
  } | null = null;

  for (const record of sorted) {
    const parsed = parseTestResultInterpretation(
      record.interpretation,
      record.totalScore
    );

    if (parsed.kind === "PHQA") {
      // Rule 1: Permanent referral block (any PHQ-A ever with level >= 4 or suicideRisk)
      if (parsed.phqaLevel >= 4 || parsed.suicideRisk) {
        return { allowed: false, code: "CHAT_BLOCKED_REFERRAL" };
      }
      hasCountableAssessment = true;
      latestPhqa = { record, parsed };
    } else if (parsed.kind === "DASS21") {
      hasCountableAssessment = true;
      latestDass = { record, parsed };
    }
  }

  // Rule 2: No valid DASS-21 or PHQ-A yet
  if (!hasCountableAssessment) {
    return {
      allowed: false,
      code: "CHAT_NEEDS_ASSESSMENT",
      target: "/assessment",
    };
  }

  // Rule 3: Latest DASS-21 has depression risk (severity >= 1) and no subsequent PHQ-A
  if (latestDass && latestDass.parsed.depressionSeverity >= 1) {
    const hasSubsequentPhqa =
      latestPhqa !== null &&
      compareRecordsChronologically(latestPhqa.record, latestDass.record) > 0;

    if (!hasSubsequentPhqa) {
      return {
        allowed: false,
        code: "CHAT_NEEDS_ASSESSMENT",
        target: "/assessment/phq-a",
      };
    }
  }

  // Rule 4: Allowed (check if latest DASS-21 is older than 14 days for optional retake prompt)
  const lastDassAt = latestDass ? latestDass.record.createdAt.toISOString() : null;
  const dassRetakeDue =
    latestDass !== null &&
    nowMs - latestDass.record.createdAt.getTime() >= DASS_RETAKE_MS;

  if (
    latestPhqa &&
    (!latestDass ||
      compareRecordsChronologically(latestPhqa.record, latestDass.record) > 0)
  ) {
    return {
      allowed: true,
      chatLevel: latestPhqa.parsed.phqaLevel as 1 | 2 | 3,
      dassRetakeDue,
      lastDassAt,
    };
  }

  return {
    allowed: true,
    chatLevel: 1,
    dassRetakeDue,
    lastDassAt,
  };
};
