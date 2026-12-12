import { ChatTopicKey } from "../services/groqService";

export type TopicChipId =
  | "grades"
  | "coursework"
  | "university"
  | "money"
  | "family"
  | "friends"
  | "confidence"
  | "no_rest"
  | "sleep"
  | "commute"
  | "love"
  | "part_time"
  | "other";

export interface TopicChipDefinition {
  id: TopicChipId;
  labelTh: string;
  labelEn: string;
  card: ChatTopicKey | null;
}

export const TOPIC_CHIPS: readonly TopicChipDefinition[] = [
  {
    id: "grades",
    labelTh: "เกรด การสอบ เป้าหมายผลการเรียน",
    labelEn: "Grades, exams, or academic goals",
    card: "study",
  },
  {
    id: "coursework",
    labelTh: "เรียนไม่เข้าใจ งานเรียนเยอะ",
    labelEn: "Hard to follow classes or heavy coursework",
    card: "study",
  },
  {
    id: "university",
    labelTh: "การเรียนการสอน อาคารสถานที่ บริการของมหาวิทยาลัย",
    labelEn: "Teaching, campus facilities, or university services",
    card: "study",
  },
  {
    id: "money",
    labelTh: "เงินไม่พอใช้",
    labelEn: "Not enough money",
    card: "money",
  },
  {
    id: "family",
    labelTh: "ครอบครัว / ความคาดหวังของพ่อแม่",
    labelEn: "Family or parents' expectations",
    card: "family",
  },
  {
    id: "friends",
    labelTh: "เพื่อน การเข้ากับคนอื่น",
    labelEn: "Friends or getting along with others",
    card: "friends",
  },
  {
    id: "confidence",
    labelTh: "ไม่มั่นใจในตัวเอง",
    labelEn: "Lack of self-confidence",
    card: "self",
  },
  {
    id: "no_rest",
    labelTh: "ไม่มีเวลาพักผ่อน",
    labelEn: "Not enough time to rest",
    card: "sleep",
  },
  {
    id: "sleep",
    labelTh: "นอนไม่หลับ หรือนอนมากเกินไป",
    labelEn: "Trouble sleeping or sleeping too much",
    card: "sleep",
  },
  {
    id: "commute",
    labelTh: "เดินทางไกล ใช้เวลาเดินทางนาน",
    labelEn: "Long commute to campus",
    card: "sleep",
  },
  {
    id: "love",
    labelTh: "ความรัก / เลิกรา",
    labelEn: "Love or breakup",
    card: "love",
  },
  {
    id: "part_time",
    labelTh: "งานพิเศษระหว่างเรียน",
    labelEn: "Part-time job while studying",
    card: "work",
  },
  {
    id: "other",
    labelTh: "เรื่องอื่น",
    labelEn: "Something else",
    card: null,
  },
] as const;

export const MAX_TOPIC_CHIPS = TOPIC_CHIPS.length; // 13

export const TOPIC_CHIP_MAP: Readonly<Record<TopicChipId, TopicChipDefinition>> =
  TOPIC_CHIPS.reduce((acc, chip) => {
    acc[chip.id] = chip;
    return acc;
  }, {} as Record<TopicChipId, TopicChipDefinition>);

export const isValidTopicChipId = (value: unknown): value is TopicChipId =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(TOPIC_CHIP_MAP, value);

/**
 * Validates request chip array:
 * - must be an array
 * - max 13 items
 * - every item must exist in TOPIC_CHIP_MAP
 * - no duplicate chip IDs
 */
export const validateChipIds = (rawChips: unknown): TopicChipId[] | null => {
  if (!Array.isArray(rawChips) || rawChips.length > MAX_TOPIC_CHIPS) {
    return null;
  }

  const seen = new Set<TopicChipId>();
  const valid: TopicChipId[] = [];
  for (const item of rawChips) {
    if (!isValidTopicChipId(item) || seen.has(item)) {
      return null;
    }
    seen.add(item);
    valid.push(item);
  }
  return valid;
};

/**
 * Maps validated chip IDs to deduplicated ChatTopicKey cards preserving order.
 * "other" produces no card.
 */
export const mapChipsToCards = (chipIds: readonly TopicChipId[]): ChatTopicKey[] => {
  const seen = new Set<ChatTopicKey>();
  const cards: ChatTopicKey[] = [];
  for (const id of chipIds) {
    const card = TOPIC_CHIP_MAP[id]?.card;
    if (card && !seen.has(card)) {
      seen.add(card);
      cards.push(card);
    }
  }
  return cards;
};
