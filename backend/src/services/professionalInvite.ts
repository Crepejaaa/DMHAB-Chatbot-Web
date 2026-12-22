const PROFESSIONAL_KEYWORDS = [
  "แพทย์",
  "หมอ",
  "นักจิตวิทยา",
  "doctor",
  "psychologist",
  "psychiatrist",
  "therapist",
];

export const NO_INVITE_INSTRUCTION_TH =
  "ข้อความนี้ห้ามชวนหรือพูดถึงการพบแพทย์ หมอ จิตแพทย์ หรือนักจิตวิทยา";
export const NO_INVITE_INSTRUCTION_EN =
  "In this reply, do not suggest or mention seeing a doctor, psychiatrist or psychologist.";

export const NO_INVITE_RETRY_TH =
  "คำตอบก่อนหน้าพูดถึงการพบแพทย์หรือนักจิตวิทยา ซึ่งห้ามในข้อความนี้ ให้เขียนคำตอบใหม่โดยไม่พูดถึงเรื่องนี้เลย";
export const NO_INVITE_RETRY_EN =
  "Your previous reply mentioned seeing a doctor or psychologist, which is not allowed in this reply. Rewrite it without mentioning this at all.";

export const NO_INVITE_FALLBACK_TH =
  "น้องมุกห่วงใยรับฟังอยู่นะคะ เล่าเพิ่มเติมตามจังหวะที่คุณสบายใจได้เลยค่ะ";
export const NO_INVITE_FALLBACK_EN =
  "I'm here listening with care. Feel free to share more at your own pace.";

export const mentionsProfessional = (text: string): boolean => {
  if (!text) return false;
  const cleaned = text.toLowerCase().split("หมอน").join("");
  return PROFESSIONAL_KEYWORDS.some((keyword) => cleaned.includes(keyword));
};

export interface ProfessionalInviteCheckInput {
  level: 1 | 2 | 3;
  userTurnCount: number;
  botMessages: string[];
  userMessage: string;
}

export const shouldBlockProfessionalInvite = (
  input: ProfessionalInviteCheckInput
): boolean => {
  if (input.level !== 3) return false;
  if (mentionsProfessional(input.userMessage)) return false;
  if (input.userTurnCount <= 1) return true;
  if (input.botMessages.some((msg) => mentionsProfessional(msg))) return true;
  return false;
};
