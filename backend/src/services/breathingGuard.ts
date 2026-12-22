export const BREATHING_RETRY_TH =
  "คำตอบก่อนหน้าแนะนำวิธีหายใจที่ไม่อยู่ในแหล่งอ้างอิง ให้เขียนคำตอบใหม่ ถ้าจะชวนฝึกหายใจ ให้ใช้วิธีจากชุดการ์ดกรมสุขภาพจิตเท่านั้น";

export const BREATHING_RETRY_EN =
  "Your previous reply suggested a breathing method that is not in our sources. Rewrite it. If you suggest breathing, use only the Department of Mental Health method.";

const PATTERN_478 = /(?:^|[^\d])4[\s\-\u2011\u2013\u2014]+7[\s\-\u2011\u2013\u2014]+8(?:$|[^\d])/;
const PATTERN_BOX_BREATHING = /\bbox\s+breathing\b/i;

export const mentionsUnsourcedBreathing = (text: string): boolean => {
  if (!text) return false;
  return PATTERN_478.test(text) || PATTERN_BOX_BREATHING.test(text);
};
