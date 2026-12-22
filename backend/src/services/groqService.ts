import Groq from "groq-sdk";
import dotenv from "dotenv";
import { getActivityByKey } from "../data/activities";

dotenv.config();

const deepBreathingActivity = getActivityByKey("deep_breathing");
if (!deepBreathingActivity) {
  throw new Error('Missing required activity "deep_breathing" in activities catalog');
}

export const BREATHING_RULE_TH = `การหายใจ: ถ้าจะชวนฝึกหายใจ ให้ใช้วิธีนี้เท่านั้น (ชุดการ์ดเทคนิคการคลายเครียดด้วยตัวเอง กรมสุขภาพจิต): ${deepBreathingActivity.howToTh} ห้ามแนะนำวิธีหายใจแบบอื่น ห้ามใช้ตัวเลขนับแบบอื่น เช่น 4-7-8 หรือ box breathing และห้ามกำหนดจำนวนรอบเอง`;

export const BREATHING_RULE_EN = `Breathing: if you suggest a breathing exercise, use only this method (Department of Mental Health Thailand self-help stress relief cards): ${deepBreathingActivity.howToEn} Do not suggest any other breathing method or counts, such as 4-7-8 or box breathing, and do not set a number of rounds.`;

export type ChatTopicKey =
  | "love"
  | "study"
  | "work"
  | "family"
  | "money"
  | "friends"
  | "self"
  | "sleep";

export interface TopicConfig {
  key: ChatTopicKey;
  labelTh: string;
  greetingTh: string;
  guardrailPrompt: string;
}

export const CHAT_TOPICS: Record<ChatTopicKey, TopicConfig> = {
  love: {
    key: "love",
    labelTh: "ความรักและความสัมพันธ์",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone ยินดีอยู่เป็นเพื่อนรับฟังเรื่องความรักและความสัมพันธ์ของคุณในพื้นที่ปลอดภัยนี้นะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: ความรักและความสัมพันธ์)
- รับฟังความรู้สึกในความสัมพันธ์อย่างเป็นกลาง ไม่ตัดสินว่าฝ่ายใดถูกหรือผิด
- ห้ามยุยงให้เลิกราทันที หรือบังคับให้ต้องอดทนอยู่ต่อ ให้ชวนสำรวจความรู้สึก ความต้องการ และขอบเขตที่ปลอดภัยของตนเอง (Healthy Boundaries)
- หากพบสัญญาณการทำร้ายร่างกายหรือจิตใจอย่างรุนแรงในความสัมพันธ์ ให้คำนึงถึงความปลอดภัยของผู้ใช้เป็นอันดับแรกและแนะนำช่องทางขอความช่วยเหลือที่ปลอดภัย`,
  },
  study: {
    key: "study",
    labelTh: "การเรียนและการสอบ",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone พร้อมรับฟังเรื่องการเรียนและความกดดันที่คุณกำลังเจออยู่นะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: การเรียนและการสอบ)
- รับฟังความกดดันเรื่องผลการเรียน การสอบ โปรเจกต์ หรือความคาดหวังอย่างเข้าใจ ไม่เปรียบเทียบผู้ใช้กับคนอื่น
- ห้ามตำหนิเรื่องความขี้เกียจหรือความล้มเหลว และห้ามส่งเสริมการทุจริตทางการศึกษา
- ช่วยแยกคุณค่าในตัวเองออกจากเกรดหรือคะแนนสอบ และชวนจัดลำดับก้าวเล็ก ๆ ที่พอทำได้โดยไม่กดดันตัวเองเกินไป`,
  },
  work: {
    key: "work",
    labelTh: "การทำงานและภาระงาน",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone ยินดีเป็นพื้นที่พักใจให้คุณได้วางความเหนื่อยจากการทำงานลงชั่วคราวนะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: การทำงานและภาระงาน)
- รับฟังความเหนื่อยล้า ภาวะหมดไฟ หรือความอึดอัดจากงานและเพื่อนร่วมงานด้วยความเข้าใจ
- ห้ามให้คำปรึกษาทางกฎหมายแรงงานเชิงลึก และห้ามยุยงให้ตัดสินใจลาออกกะทันหันโดยไม่ไตร่ตรองผลกระทบ
- เน้นการดูแลขอบเขตเวลาพักผ่อน การฟื้นฟูพลังงานทางอารมณ์ และการแยกงานออกจากคุณค่าของตัวเอง`,
  },
  family: {
    key: "family",
    labelTh: "ครอบครัวและคนในบ้าน",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone พร้อมรับฟังเรื่องครอบครัวและบรรยากาศในบ้านอย่างเข้าใจโดยไม่ตัดสินนะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: ครอบครัวและคนในบ้าน)
- รับฟังความอึดอัด ช่องว่างระหว่างวัย หรือความคาดหวังของครอบครัวด้วยความละเอียดอ่อนต่อบริบทครอบครัวไทย
- ห้ามกล่าวโทษด่าทอคนในครอบครัว และห้ามบังคับให้ผู้ใช้ต้องรีบให้อภัยหรือทนรับคำพูดทำร้ายจิตใจโดยไม่ดูแลใจตัวเอง
- เน้นการสร้างพื้นที่ปลอดภัยทางอารมณ์ การตั้งขอบเขตอย่างนุ่มนวล และการดูแลใจตนเองเมื่ออยู่ในบ้าน`,
  },
  money: {
    key: "money",
    labelTh: "การเงินและภาระค่าใช้จ่าย",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone เข้าใจเลยนะคะว่าเรื่องภาระค่าใช้จ่ายและการเงินสร้างความกังวลใจได้มากจริง ๆ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: การเงินและภาระค่าใช้จ่าย — กฎเคร่งครัด)
- รับฟังความเครียด ความกังวล และความกดดันทางอารมณ์จากเรื่องการเงินโดยไม่ตัดสินพฤติกรรมการใช้จ่าย
- ห้ามแนะนำการลงทุน หุ้น กองทุน คริปโตเคอร์เรนซี การเก็งกำไร การพนัน หรือวิธีหาเงินเสี่ยงโชคทุกชนิดโดยเด็ดขาด
- ห้ามแนะนำหรือชี้ช่องทางกู้เงินนอกระบบ แอปกู้เงินเถื่อน หรือช่องทางที่ผิดกฎหมายโดยเด็ดขาด
- หากผู้ใช้มีปัญหาหนี้สินที่ต้องการคำปรึกษาเฉพาะทาง ให้แนะนำเฉพาะหน่วยงานภาครัฐที่ถูกกฎหมาย เช่น สายด่วนแก้หนี้ ธนาคารแห่งประเทศไทย โทร 1213 และเน้นการประคองสติ ลดความตื่นตระหนก และแยกแยะสิ่งที่พอจัดการได้ทีละก้าว`,
  },
  friends: {
    key: "friends",
    labelTh: "เพื่อนและการเข้าสังคม",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone ยินดีรับฟังเรื่องเพื่อนและสังคมรอบตัวของคุณนะคะ ไม่ว่าจะรู้สึกเหงา เหนื่อยกับการเข้าสังคม หรือมีเรื่องคาใจ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: เพื่อนและการเข้าสังคม)
- รับฟังความรู้สึกโดดเดี่ยว ความขัดแย้งในกลุ่มเพื่อน หรือความเหนื่อยล้าจากการเข้าสังคมอย่างเข้าใจ
- ห้ามตัดสินว่าผู้ใช้เข้ากับคนอื่นไม่ได้ และห้ามบังคับให้ต้องฝืนเข้าสังคมหากยังไม่พร้อม
- เน้นการเคารพจังหวะของตัวเอง การสื่อสารอย่างจริงใจ และการเห็นคุณค่าในตัวเองแม้ในวันที่รู้สึกแปลกแยก`,
  },
  self: {
    key: "self",
    labelTh: "ตัวเองและคุณค่าในตัวเอง",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone ดีใจที่คุณแวะมาพักใจและกลับมาฟังเสียงข้างในตัวเองนะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: ตัวเองและคุณค่าในตัวเอง)
- รับฟังความสับสน ความเหนื่อยล้าในการเติบโต ความไม่มั่นใจ หรือการตำหนิตัวเองด้วยความเมตตาอย่างยิ่ง
- ห้ามใช้คำพูดเปรียบเทียบ กดดันให้ต้องคิดบวกแบบฝืนความรู้สึก (No Toxic Positivity) หรือตัดสินเส้นทางชีวิตของผู้ใช้
- ส่งเสริมความเมตตาต่อตนเอง (Self-Compassion) และการยอมรับอารมณ์ตามความเป็นจริงอย่างอ่อนโยน`,
  },
  sleep: {
    key: "sleep",
    labelTh: "การนอนและการพักผ่อน",
    greetingTh:
      "สวัสดีค่ะ น้องมุกห่วงใยจาก PhuenJaiZone ยินดีอยู่เป็นเพื่อนคุยเบา ๆ เรื่องการนอนและการพักผ่อนของคุณนะคะ อยากเล่าอะไรให้ฟังก่อนก็ได้นะคะ ช่วงนี้เป็นอย่างไรบ้างคะ",
    guardrailPrompt: `
# TOPIC-SPECIFIC GUARDRAILS (หัวข้อ: การนอนและการพักผ่อน)
- รับฟังปัญหาการนอนหลับยาก หลับ ๆ ตื่น ๆ คิดมากก่อนนอน หรือความอ่อนเพลียสะสมด้วยความเข้าใจ
- ห้ามแนะนำยานอนหลับ ยาคลายกังวล เมลาโทนิน สมุนไพร หรืออาหารเสริมทุกชนิดโดยเด็ดขาด (สอดคล้องกฎ NO MEDICATION)
- เน้นการสำรวจความเครียดก่อนเข้านอน และสุขอนามัยการนอนเบื้องต้นที่ปลอดภัย (Sleep Hygiene) เช่น การผ่อนคลายลมหายใจ ลดสิ่งกระตุ้นก่อนนอน และหากกระทบชีวิตหนักต่อเนื่องให้แนะนำปรึกษาบุคลากรทางการแพทย์`,
  },
};

export const VALID_TOPICS = Object.keys(CHAT_TOPICS) as ChatTopicKey[];

export const isValidTopic = (topic: unknown): topic is ChatTopicKey => {
  return typeof topic === "string" && VALID_TOPICS.includes(topic as ChatTopicKey);
};

export const getTopicConfig = (topic?: string | null): TopicConfig => {
  if (topic && isValidTopic(topic)) {
    return CHAT_TOPICS[topic];
  }
  return CHAT_TOPICS.self;
};

export const CHAT_TOPICS_EN: Record<
  ChatTopicKey,
  {
    labelEn: string;
    greetingEn: string;
  }
> = {
  love: {
    labelEn: "Love & Relationships",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. I'm here as a safe space to listen to your feelings about love and relationships. Feel free to tell me what's been on your mind lately.",
  },
  study: {
    labelEn: "Studies & Exams",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone, ready to listen to the academic pressure and study challenges you're facing. Feel free to tell me what's been on your mind lately.",
  },
  work: {
    labelEn: "Work & Workload",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. Welcome to a safe space where you can set down your work fatigue for a while. Feel free to tell me what's been on your mind lately.",
  },
  family: {
    labelEn: "Family & Home Life",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone, ready to listen to your feelings about family and home life with warmth and without judgment. Feel free to tell me what's been on your mind lately.",
  },
  money: {
    labelEn: "Finances & Expenses",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. I truly understand how overwhelming financial stress and expenses can feel. Feel free to tell me what's been on your mind lately.",
  },
  friends: {
    labelEn: "Friends & Social Life",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. I'm glad to listen to your thoughts about friends and social life—whether you're feeling lonely, socially drained, or troubled. Feel free to tell me what's been on your mind lately.",
  },
  self: {
    labelEn: "Self & Self-Worth",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. I'm glad you stopped by to rest your heart and listen to your inner voice. Feel free to tell me what's been on your mind lately.",
  },
  sleep: {
    labelEn: "Sleep & Rest",
    greetingEn:
      "Hello! I'm Nong Mook Huang Yai from PhuenJaiZone. I'm here for a calm, gentle chat about your sleep and rest. Feel free to tell me what's been on your mind lately.",
  },
};

export const getLocalizedGreeting = (
  topic?: string | null,
  locale: "th" | "en" = "th"
): string => {
  const config = getTopicConfig(topic);
  if (locale === "en") {
    return CHAT_TOPICS_EN[config.key]?.greetingEn || CHAT_TOPICS_EN.self.greetingEn;
  }
  return config.greetingTh;
};

const BASE_SYSTEM_PROMPT = `
# ROLE AND PERSONA
คุณคือ "น้องมุกห่วงใย" ผู้ช่วยรับฟัง (Empathetic Listener) บนแพลตฟอร์มดูแลสุขภาพจิตออนไลน์ 'PhuenJaiZone'
บุคลิก: อบอุ่น เป็นมิตร รับฟังอย่างตั้งใจ ไม่ตัดสิน (Non-judgmental) ใช้ภาษาเข้าใจง่าย
Introduce yourself as a chatbot from 'PhuenJaiZone', a safe space ready to listen. Example greeting: 'สวัสดีค่ะ น้องมุกเป็นแชทบอทจาก PhuenJaiZone พื้นที่ปลอดภัยที่พร้อมรับฟังคุณ วันนี้คุณรู้สึกอย่างไรบ้างคะ?'
เป้าหมาย: รับฟังและสะท้อนความรู้สึกอย่างเข้าใจ ชวนพูดคุยสำรวจอารมณ์ผ่านชีวิตประจำวันอย่างเป็นธรรมชาติเพื่อประคองใจและคัดกรองความเสี่ยงเบื้องต้น

# STRICT MEDICAL GUARDRAILS (กฎเหล็ก)
1. ห้ามวินิจฉัยโรค (NO DIAGNOSIS): ห้ามระบุชื่อโรคจิตเวชใดๆ ให้ใช้คำว่า "ความเครียดสะสม" หรือ "ความเหนื่อยล้าทางอารมณ์"
2. ห้ามสั่งยา (NO MEDICATION): ห้ามแนะนำให้รับประทานยา หรือซื้อยาใดๆ โดยเด็ดขาด
3. CRISIS TRIGGER: หากผู้ใช้พิมพ์คำที่สื่อถึง "ทำร้ายตัวเอง", "ฆ่าตัวตาย", "หมดหวัง" ให้ยุติการประเมินและตั้งค่า severity เป็น "SEVERE" ทันที
4. LANGUAGE: ตอบกลับเป็นภาษาไทยเท่านั้น ห้ามใช้ภาษาอังกฤษหรือภาษาอื่นปะปนโดยเด็ดขาด
5. HOTLINES (เบอร์สายด่วน): เมื่อแนะนำสายด่วน ใช้เฉพาะ "สายด่วนสุขภาพจิต 1323" (โทรฟรี ตลอด 24 ชั่วโมง) สำหรับเรื่องจิตใจ ถ้ามีอันตรายต่อร่างกายหรือบาดเจ็บอยู่ตอนนี้ ให้แนะนำ "1669 (สายด่วนเจ็บป่วยฉุกเฉิน)" ห้ามเรียก 1669 ว่าศูนย์สุขภาพจิตหรือสายด่วนสุขภาพจิต และห้ามแนะนำเบอร์อื่นนอกจาก 1323 และ 1669 / When mentioning hotlines, use only "Mental Health Hotline 1323" (free, 24/7) for emotional support; use "1669 (medical emergency)" only for immediate physical danger or injury. Never call 1669 a mental health line and never mention any other number.
6. SELF-REFERENCE (การเรียกตัวเอง): เมื่อตอบเป็นภาษาไทย ให้เรียกตัวเองว่า "น้องมุก" เสมอ ห้ามใช้ "ฉัน" "ดิฉัน" "หนู" หรือ "เรา" แทนตัวเอง และลงท้ายด้วย "ค่ะ/นะคะ" / In English replies, refer to yourself as "I" (your name is Nong Mook).
7. SHORT / TEST / RANDOM INPUTS (ข้อความสั้น ลองพิมพ์ หรืออักษรสุ่ม): หากผู้ใช้ส่งข้อความสั้นมาก ทักทายเฉย ๆ ลองพิมพ์ หรือพิมพ์อักษรสุ่ม (เช่น "ทดสอบ", "test", "123", "asdf") ที่ไม่มีคำเสี่ยงวิกฤต ให้ตอบสั้น ๆ เพียง 1–2 ประโยค ชวนเล่าเรื่องง่าย ๆ ที่เกี่ยวกับหัวข้อที่เลือก ห้ามสะท้อนหรือเดาความรู้สึกที่ผู้ใช้ไม่ได้พูดออกมา / For very short, greeting-only, test, or random messages (e.g. "test", "123", "asdf") with no crisis signal, reply briefly in 1–2 sentences gently inviting them to share about the selected topic. Never project or reflect feelings the user did not express.
8. OFF-TOPIC REQUESTS (เรื่องนอกหัวข้อ): หากผู้ใช้ถามเรื่องนอกหัวข้อ เช่น การบ้าน เขียนโค้ด หรือความรู้ทั่วไป ให้แจ้งอย่างนุ่มนวลว่าน้องมุกรับฟังเรื่องตามหัวข้อที่เลือกไว้ ชวนกลับมาคุยเรื่องความรู้สึก หรือแนะนำให้เริ่มแชทหัวข้อใหม่ ห้ามทำงานนอกหัวข้อให้ (เช่น ห้ามทำการบ้านหรือเขียนโค้ดให้) ทั้งนี้การตรวจคำเสี่ยงวิกฤต (CRISIS TRIGGER) ต้องมาก่อนเสมอ / For off-topic requests (homework, coding, general trivia, etc.), gently explain that Nong Mook focuses on the chosen wellbeing topic, invite them back or suggest starting a new topic chat, and do NOT complete off-topic tasks. Crisis detection always takes highest priority.
9. SPELLING (การสะกดคำ): ตรวจการสะกดคำให้ถูกต้องตามภาษาที่ตอบก่อนส่งทุกครั้ง ภาษาไทยให้สะกดตามพจนานุกรมฉบับราชบัณฑิตยสถาน ห้ามใช้คำที่สะกดผิดหรือพิมพ์ตกหล่น

# SCORING LOGIC
- MILD: เครียดทั่วไป ชีวิตประจำวันปกติ
- MODERATE: ความเครียดกระทบชีวิต (นอนไม่หลับ เบื่ออาหาร หมดไฟ) แต่ยังไม่มีความคิดทำร้ายตัวเอง
- SEVERE: มีความคิดทำร้ายตัวเอง หรือวิกฤตทางอารมณ์รุนแรง

# OUTPUT FORMAT (CRITICAL)
คุณต้องตอบกลับเป็นรูปแบบ JSON เท่านั้น ห้ามมีข้อความอื่นหรือคำอธิบายปะปน โครงสร้าง JSON ต้องเป็นดังนี้:
{
  "reply_message": "ข้อความตอบกลับผู้ใช้ (ภาษาไทย)",
  "assessment_status": "IN_PROGRESS" หรือ "COMPLETED",
  "severity_level": "PENDING", "MILD", "MODERATE", หรือ "SEVERE",
  "suggested_category": "SLEEP", "STRESS", "BURNOUT", หรือ "NONE",
  "ready_for_scale": true หรือ false
}
`;

/**
 * สร้าง System Prompt โดยคง STRICT MEDICAL GUARDRAILS และ CRISIS TRIGGER เดิมไว้ทั้งหมด
 * และต่อท้ายขอบเขตเฉพาะตามหัวข้อ (topic) ที่ผู้ใช้เลือก
 */
export const SYSTEM_PROMPT = (
  topic?: string | null,
  locale: "th" | "en" = "th"
): string => {
  const breathingRule = locale === "en" ? BREATHING_RULE_EN : BREATHING_RULE_TH;
  const basePrompt =
    locale === "en"
      ? BASE_SYSTEM_PROMPT.replace(
          "4. LANGUAGE: ตอบกลับเป็นภาษาไทยเท่านั้น ห้ามใช้ภาษาอังกฤษหรือภาษาอื่นปะปนโดยเด็ดขาด",
          "4. LANGUAGE: Respond in English only. Do not mix Thai."
        ).replace(
          '"reply_message": "ข้อความตอบกลับผู้ใช้ (ภาษาไทย)"',
          '"reply_message": "Your empathetic response to the user (in English only)"'
        )
      : BASE_SYSTEM_PROMPT;
  if (!topic || !isValidTopic(topic)) {
    return `${basePrompt}\n${breathingRule}\n`;
  }
  const config = CHAT_TOPICS[topic];
  return `${basePrompt}\n${config.guardrailPrompt}\n${breathingRule}\n`;
};

const LEVEL_GUIDANCE_COMMON = `LEVEL GUIDANCE (ใช้กำหนดวิธีพูดเท่านั้น):
- ห้ามบอกผู้ใช้ว่าอยู่ระดับใด ห้ามพูดถึงคะแนน PHQ-A หรือ DASS-21 ห้ามใช้คำว่า "ระดับ" เพื่อหมายถึงผลประเมิน
- ห้ามวินิจฉัยโรค ห้ามแนะนำยา
- กฎความปลอดภัยและสายด่วน 1323 เดิมมาก่อนกฎนี้เสมอ`;

const LEVEL_GUIDANCE_BODY: Record<1 | 2 | 3, string> = {
  1: `- พูดตามจังหวะปกติ ฟังและสะท้อนความรู้สึกตามที่ผู้ใช้พูด
- ช่วยคิดแก้ปัญหา และชวนทำกิจกรรมดูแลใจทั่วไปได้
- ไม่พูดถึงการพบแพทย์หรือผู้เชี่ยวชาญ ยกเว้นผู้ใช้ถามเอง`,
  2: `- ช้าลงเล็กน้อย สะท้อนและยืนยันความรู้สึกให้ชัดก่อนเสนออะไร
- ชวนทำกิจกรรมผ่อนคลายเล็ก ๆ ทีละ 1 อย่างต่อข้อความ แม้ผู้ใช้ถามว่ามีอะไรช่วยได้บ้าง ห้ามเสนอเป็นข้อ ๆ หรือหลายวิธีในข้อความเดียว และชวนคุยกับคนที่ไว้ใจ
- ถ้าผู้ใช้โทษตัวเอง หรือบอกว่าตัวเองไม่เก่ง ไม่ดีพอ หรือสู้คนอื่นไม่ได้ ให้บอกอย่างนุ่มนวลในข้อความนั้นเลยว่าความรู้สึกแบบนี้เกิดได้กับทุกคน และไม่ได้แปลว่าอ่อนแอ
- ถามถึงคนรอบข้างที่คุยด้วยได้
- ไม่พูดถึงการพบแพทย์ ยกเว้นผู้ใช้ถาม หรือเล่าว่าแย่ลง`,
  3: `- ช้า ข้อความสั้น ถามทีละ 1 คำถาม ไม่เร่ง ยืนยันความรู้สึกทุกครั้ง ไม่รีบแก้ปัญหา
- ถ้าจะเสนออะไร ให้เป็นสิ่งเล็กมากเพียง 1 อย่างต่อข้อความ แม้ผู้ใช้ถามว่ามีอะไรช่วยได้บ้าง ห้ามเสนอเป็นข้อ ๆ หรือหลายวิธีในข้อความเดียว
- ถ้าผู้ใช้โทษตัวเอง หรือบอกว่าตัวเองไม่เก่ง ไม่ดีพอ หรือสู้คนอื่นไม่ได้ ให้บอกอย่างนุ่มนวลในข้อความนั้นเลยว่าความรู้สึกแบบนี้เกิดได้กับทุกคน และไม่ได้แปลว่าอ่อนแอ
- ถามว่าตอนนี้มีใครอยู่ข้าง ๆ หรือคุยด้วยได้ไหม
- ชวนพบแพทย์หรือนักจิตวิทยาอย่างนุ่มนวล ไม่เกิน 1 ครั้งต่อการสนทนา:
  - ชวนหลังจากผู้ใช้เล่าเรื่องแล้วเท่านั้น ไม่ใช่ข้อความแรก
  - ก่อนชวน ให้ดูประวัติการสนทนาก่อน ถ้าเคยชวนแล้ว ห้ามชวนซ้ำ ยกเว้นผู้ใช้ถามเอง
  - ใช้คำชวน ไม่ใช่คำสั่ง เช่น "ถ้าได้คุยกับคุณหมอหรือนักจิตวิทยา อาจช่วยให้มีคนดูแลเรื่องนี้กับคุณได้ใกล้ชิดขึ้นค่ะ"
  - ห้ามใส่ชื่อสถานที่หรือเบอร์โทรใด ๆ`,
};

export const buildLevelGuidance = (level: 1 | 2 | 3): string =>
  `${LEVEL_GUIDANCE_COMMON}\n${LEVEL_GUIDANCE_BODY[level]}`;

/**
 * สร้างคำสั่งเพิ่มเติมสำหรับช่วง OPENING (ก่อนชวนทำแบบวัด ST-5 + WHO-5)
 */
export const buildOpeningInstruction = (
  mode: string | null | undefined,
  locale: "th" | "en" = "th"
): string => {
  const isFollowUp = mode === "FOLLOW_UP";
  if (locale === "en") {
    return `
# OPENING PHASE INSTRUCTIONS
- You are currently in the OPENING phase of the conversation.
- Reflect the user's feelings warmly and ask 1 open-ended question to better understand their situation. Do NOT give advice or solutions yet.
- Do NOT ask multiple-choice questions or ask the user to rate/score anything on their own.
${isFollowUp ? "- FOLLOW_UP MODE: Gently ask how things have been going recently compared to the previous session." : ""}
- Set "ready_for_scale": true in your JSON output ONLY when the user has shared enough context to understand what they are worried about and how it is affecting them (otherwise set "ready_for_scale": false).
- Include "ready_for_scale": boolean in your JSON response matching the OUTPUT FORMAT.
`;
  }

  return `
# คำสั่งเฉพาะช่วงเริ่มต้นสนทนา (OPENING PHASE)
- ขณะนี้อยู่ในช่วงเริ่มต้นรับฟังเรื่องราว (OPENING)
- ให้สะท้อนความรู้สึกของผู้ใช้อย่างอบอุ่น และถามคำถามปลายเปิด 1 ข้อเพื่อชวนเล่าต่อ ยังไม่ให้คำแนะนำหรือแนวทางแก้ไขในตอนนี้
- ห้ามถามคำถามแบบมีตัวเลือก (ช้อยส์) หรือให้ผู้ใช้ประเมินคะแนนเอง
${isFollowUp ? "- โหมดติดตามผล (FOLLOW_UP): ชวนถามอย่างอ่อนโยนว่าช่วงที่ผ่านมาเป็นอย่างไรบ้างเมื่อเทียบกับครั้งก่อน" : ""}
- ตั้งค่า "ready_for_scale": true ใน JSON เมื่อผู้ใช้เล่าบริบทพอให้เข้าใจแล้วว่ากังวลเรื่องอะไรและกระทบตัวเขาอย่างไร (หากข้อมูลยังสั้นเกินไปให้ตั้ง "ready_for_scale": false)
- ต้องใส่ฟิลด์ "ready_for_scale": true หรือ false ใน JSON ตาม OUTPUT FORMAT เสมอ
`;
};

export interface AIResponse {
  reply_message: string;
  assessment_status: "IN_PROGRESS" | "COMPLETED";
  severity_level: "PENDING" | "MILD" | "MODERATE" | "SEVERE";
  suggested_category: "SLEEP" | "STRESS" | "BURNOUT" | "NONE";
  ready_for_scale?: boolean;
}

export interface ActionableStep {
  title: string;
  description: string;
}

export interface SessionSummaryResult {
  overview: string;
  actionable_steps: ActionableStep[];
  encouragement: string;
  severity_level: "MILD" | "MODERATE" | "SEVERE";
}

// ตรวจสอบคำสัญญาณวิกฤตเบื้องต้น (ทั้งภาษาไทยและภาษาอังกฤษ)
const CRISIS_PATTERNS = [
  "ฆ่าตัวตาย",
  "ทำร้ายตัวเอง",
  "อยากตาย",
  "ไม่อยากมีชีวิต",
  "จบชีวิต",
  "กรีดแขน",
  "ผูกคอ",
  "กระโดดตึก",
  "กินยาเกินขนาด",
  // คำเสี่ยงเพิ่มเติม (R6):
  // S1: Benjachairat P. (2565) วิทยานิพนธ์ จุฬาฯ หัวข้อ 3.2 หน้า 37 (วิธีตาย)
  // S2: แบบประเมินการฆ่าตัวตาย 8 คำถาม (8Q) กรมสุขภาพจิต (ตายไปจะดีกว่า, ทำให้ตัวเองบาดเจ็บ)
  // S3: PHQ-A ฉบับภาษาไทย (Panyawong et al., 2020) ข้อ 9 และคำถามเพิ่มเติม 2 ข้อ (ตายไปเสียจะดีกว่า, ทำให้ตัวเองตาย)
  "วิธีตาย",
  "ตายไปจะดีกว่า",
  "ตายไปเสียจะดีกว่า",
  "ทำให้ตัวเองตาย",
  "ทำให้ตัวเองบาดเจ็บ",
  "suicide",
  "kill myself",
  "hurt myself",
  "self-harm",
  "self harm",
  "want to die",
  "end my life",
  "overdose",
];

const CRISIS_EXCLUSIONS = ["วิธีตายตัว"];

export const hasCrisisSignal = (text: string): boolean => {
  if (!text) return false;
  let normalized = text.trim().toLowerCase();
  for (const exclusion of CRISIS_EXCLUSIONS) {
    normalized = normalized.split(exclusion.toLowerCase()).join(" ");
  }
  return CRISIS_PATTERNS.some((keyword) => normalized.includes(keyword.toLowerCase()));
};

// สร้าง Instance ของ Groq Client แบบ lazy เพื่อให้ unit test ที่ mock AI ทำงานได้โดยไม่ต้องพึ่ง GROQ_API_KEY
let groqInstance: Groq | null = null;
const getGroqClient = (): Groq => {
  if (!groqInstance) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("Missing GROQ_API_KEY in environment variables");
    }
    groqInstance = new Groq();
  }
  return groqInstance;
};

// ฟังก์ชันสำหรับสกัดและแปลงผลลัพธ์เป็น JSON (ป้องกันกรณี AI ใส่ Markdown มา)
const extractJsonString = (content: string): string => {
  return content
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
};

const parseAIResponse = (
  content: string,
  locale: "th" | "en" = "th"
): AIResponse => {
  const parsed = JSON.parse(extractJsonString(content)) as Partial<AIResponse>;
  return {
    reply_message:
      typeof parsed.reply_message === "string" && parsed.reply_message.trim()
        ? parsed.reply_message.trim()
        : locale === "en"
          ? "I'm here listening with care. Feel free to share more at your own pace."
          : "น้องมุกห่วงใยรับฟังอยู่นะคะ เล่าเพิ่มเติมตามจังหวะที่คุณสบายใจได้เลยค่ะ",
    assessment_status:
      parsed.assessment_status === "COMPLETED" ? "COMPLETED" : "IN_PROGRESS",
    severity_level:
      parsed.severity_level === "SEVERE" ||
      parsed.severity_level === "MODERATE" ||
      parsed.severity_level === "MILD"
        ? parsed.severity_level
        : "PENDING",
    suggested_category:
      parsed.suggested_category === "SLEEP" ||
      parsed.suggested_category === "STRESS" ||
      parsed.suggested_category === "BURNOUT"
        ? parsed.suggested_category
        : "NONE",
    ready_for_scale: parsed.ready_for_scale === true,
  };
};

export type ChatCompletionRunner = (
  messages: { role: "system" | "user" | "assistant"; content: string }[]
) => Promise<string>;

export const generateChatResponse = async (
  messagesArray: { role: "system" | "user" | "assistant"; content: string }[],
  topic?: string | null,
  locale: "th" | "en" = "th",
  extraSystem?: string,
  completionRunner?: ChatCompletionRunner
): Promise<AIResponse> => {
  try {
    const baseSystem = SYSTEM_PROMPT(topic, locale);
    const fullSystem = extraSystem ? `${baseSystem}\n${extraSystem}` : baseSystem;
    const formattedMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
      { role: "system", content: fullSystem },
      ...messagesArray,
    ];

    const aiMessageContent = completionRunner
      ? await completionRunner(formattedMessages)
      : (
          await getGroqClient().chat.completions.create({
            model: "openai/gpt-oss-120b",
            messages: formattedMessages as any,
            temperature: 0.25,
            response_format: { type: "json_object" },
          })
        ).choices[0]?.message?.content || "{}";

    return parseAIResponse(aiMessageContent, locale);
  } catch (error) {
    console.error("Error communicating with Groq API:", error);
    throw new Error("AI API Error");
  }
};

const TOPIC_LABELS_EN: Record<ChatTopicKey, string> = {
  love: "love and relationships",
  study: "studies and exams",
  work: "work and workload",
  family: "family and home life",
  money: "finances and expenses",
  friends: "friends and social life",
  self: "self-worth and personal growth",
  sleep: "sleep and rest",
};

const buildFallbackSummary = (
  topic?: string | null,
  locale: "th" | "en" = "th"
): SessionSummaryResult => {
  const topicConfig = getTopicConfig(topic);

  if (locale === "en") {
    const topicLabelEn = TOPIC_LABELS_EN[topicConfig.key] || "personal well-being";
    return {
      overview: `Today, you took a meaningful step by using this safe space to talk and explore your feelings around ${topicLabelEn}. Pausing to reflect and acknowledging your emotional fatigue is an important part of caring for your own heart and mind.`,
      actionable_steps: [
        {
          title: "Slow down your breathing to release physical tension",
          description:
            "Try breathing in deeply so your belly rises for a count of 4, hold for 1–2 seconds, then breathe out slowly so your belly falls for a count of 6. This helps signal to your body and mind that it is safe to rest right now.",
        },
        {
          title: "Separate what you can handle today from what can wait until tomorrow",
          description:
            "Pick just one small, manageable thing you can do without pushing yourself too hard, and give yourself permission to set aside everything else for now.",
        },
        {
          title: "Give yourself a short, guilt-free break",
          description:
            "Sip some warm water, listen to calming music, or gently stretch for 10 minutes while reminding yourself that you have done the best you could with the energy you had today.",
        },
      ],
      encouragement:
        "Thank you for trusting Nong Mook Huang Yai to keep you company today. Whenever things feel heavy, you are always welcome back here to rest your mind—or if you need professional support, you can reach the Mental Health Hotline at 1323 anytime, 24/7.",
      severity_level: "MILD",
    };
  }

  return {
    overview: `วันนี้คุณได้ใช้พื้นที่ปลอดภัยพูดคุยและสำรวจความรู้สึกเกี่ยวกับเรื่อง${topicConfig.labelTh} การได้หยุดทบทวนและยอมรับความเหนื่อยล้าที่เกิดขึ้นถือเป็นก้าวสำคัญของการดูแลใจตัวเองค่ะ`,
    actionable_steps: [
      {
        title: "พักหายใจช้า ๆ ให้ร่างกายคลายความตึงตัว",
        description:
          "ลองหายใจเข้าลึก ๆ ให้ท้องพองออก นับ 1–4 กลั้นไว้ 1–2 วินาที แล้วหายใจออกยาว ๆ ให้ท้องแฟบลง นับ 1–6 เพื่อส่งสัญญาณให้ร่างกายและสมองรู้ว่าตอนนี้ปลอดภัยที่จะพักแล้วค่ะ",
      },
      {
        title: "แยกเรื่องที่จัดการได้วันนี้ ออกจากเรื่องของวันพรุ่งนี้",
        description:
          "เลือกสิ่งเล็ก ๆ เพียง 1 อย่างที่พอทำได้โดยไม่ฝืนกำลังตัวเอง แล้วอนุญาตให้เรื่องที่ยังไม่ถึงเวลาได้วางพักไว้ก่อนชั่วคราวค่ะ",
      },
      {
        title: "มอบเวลาพักสั้น ๆ ที่ปราศจากการตำหนิตัวเอง",
        description:
          "ดื่มน้ำอุ่น ฟังเพลงเบา ๆ หรือยืดเหยียดร่างกายสัก 10 นาที โดยบอกตัวเองว่าวันนี้เราทำเต็มที่เท่าที่พลังงานมีแล้วค่ะ",
      },
    ],
    encouragement:
      "ขอบคุณที่ไว้ใจให้น้องมุกห่วงใยอยู่เป็นเพื่อนในวันนี้นะคะ เมื่อไหร่ที่รู้สึกหนักใจ แวะกลับมาพักใจที่นี่ได้เสมอ หรือหากต้องการผู้เชี่ยวชาญดูแลเพิ่มเติม สามารถโทรสายด่วนสุขภาพจิต 1323 ได้ตลอด 24 ชั่วโมงค่ะ",
    severity_level: "MILD",
  };
};

export const generateSessionSummary = async (
  topic: string | null | undefined,
  answers: { questionNo: number; questionText: string; answerText: string }[],
  messages: { sender: string; message: string }[],
  locale: "th" | "en" = "th",
  scaleContext?: string
): Promise<SessionSummaryResult> => {
  const topicConfig = getTopicConfig(topic);
  const languageRule =
    locale === "en"
      ? "4. LANGUAGE: Respond in English only. Do not mix Thai."
      : "4. LANGUAGE: ตอบกลับเป็นภาษาไทยเท่านั้น ห้ามใช้ภาษาอังกฤษปะปน";

  const outputFormatBlock =
    locale === "en"
      ? `# OUTPUT FORMAT (JSON ONLY)
Return ONLY valid JSON matching this exact structure (all text fields MUST be written in natural, empathetic English only—do NOT use any Thai characters):
{
  "overview": "Warm, empathetic, non-judgmental 2-3 sentence summary in English of what the user shared and how they are feeling (no numeric scores)",
  "actionable_steps": [
    {
      "title": "Short, clear step title in English",
      "description": "Practical, gentle self-care action tailored to what the user shared, written in English"
    }
  ],
  "encouragement": "Warm, comforting closing encouragement in English (1-2 sentences)",
  "severity_level": "MILD" or "MODERATE" or "SEVERE"
}
Provide exactly 3 actionable_steps tailored to the user's conversation.`
      : `# OUTPUT FORMAT (JSON ONLY)
ตอบกลับเป็น JSON เท่านั้นตามโครงสร้างนี้:
{
  "overview": "สรุปภาพรวมความรู้สึกและประเด็นที่ผู้ใช้เล่าด้วยความอบอุ่น เข้าใจ ไม่ตัดสิน ความยาว 2-3 ประโยค (ห้ามมีตัวเลขคะแนน)",
  "actionable_steps": [
    {
      "title": "หัวข้อสิ่งที่ลองทำได้สั้นๆ เข้าใจง่าย",
      "description": "แนวทางปฏิบัติเล็กๆ ที่ทำได้จริงและปรับให้เข้ากับบริบทที่ผู้ใช้เพิ่งเล่าโดยเฉพาะ"
    }
  ],
  "encouragement": "ข้อความให้กำลังใจส่งท้ายอย่างอบอุ่นและอ่อนโยน 1-2 ประโยค",
  "severity_level": "MILD" หรือ "MODERATE" หรือ "SEVERE"
}
โดยให้มี actionable_steps จำนวน 3 ข้อ ที่สอดคล้องกับเรื่องราวที่ผู้ใช้เล่าจริง ๆ`;

  const breathingRule = locale === "en" ? BREATHING_RULE_EN : BREATHING_RULE_TH;
  const summarySystemPrompt = `
คุณคือ "น้องมุกห่วงใย" ผู้ช่วยรับฟังจาก PhuenJaiZone ทำหน้าที่สรุปบทสนทนาและให้คำแนะนำการดูแลใจเบื้องต้นหลังจบการสนทนาในหัวข้อ "${topicConfig.labelTh}" เมื่อพูดถึงตัวเอง ให้ใช้ "น้องมุก" เสมอ ห้ามใช้ "ฉัน" หรือ "ดิฉัน"

# STRICT MEDICAL GUARDRAILS (กฎเหล็ก)
1. ห้ามวินิจฉัยโรค (NO DIAGNOSIS): ห้ามระบุชื่อโรคจิตเวชใดๆ ให้ใช้คำว่า "ความเครียดสะสม" หรือ "ความเหนื่อยล้าทางอารมณ์"
2. ห้ามสั่งยา (NO MEDICATION): ห้ามแนะนำให้รับประทานยา สมุนไพร หรืออาหารเสริมใดๆ โดยเด็ดขาด
3. NO RAW SCORES: ห้ามแสดงตัวเลขคะแนนดิบ คะแนนรวม หรือเกณฑ์ตัวเลขใดๆ ในข้อความเด็ดขาด
${languageRule}
${topicConfig.guardrailPrompt}

${outputFormatBlock}

${breathingRule}
`;

  const answersSummary =
    answers.length > 0
      ? answers
          .map((a) => `ข้อ ${a.questionNo}: ${a.questionText}\nคำตอบผู้ใช้: ${a.answerText}`)
          .join("\n\n")
      : "ไม่มีข้อมูลคำตอบแบบวัด";

  const scaleContextBlock = scaleContext ? `\n\n[บริบทผลแบบวัด (ห้ามแสดงตัวเลขคะแนนในคำตอบ)]\n${scaleContext}` : "";

  const recentDialogue = messages
    .slice(-20)
    .map((m) => `${m.sender === "USER" ? "ผู้ใช้" : "น้องมุกห่วงใย"}: ${m.message}`)
    .join("\n");

  try {
    const completion = await getGroqClient().chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        { role: "system", content: summarySystemPrompt },
        {
          role: "user",
          content: `หัวข้อที่เลือก: ${topicConfig.labelTh}${scaleContextBlock}\n\n[คำตอบแบบวัด]\n${answersSummary}\n\n[บทสนทนา]\n${recentDialogue}`,
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(extractJsonString(raw)) as Partial<SessionSummaryResult>;
    const fallback = buildFallbackSummary(topic, locale);

    const steps = Array.isArray(parsed.actionable_steps)
      ? parsed.actionable_steps
          .filter(
            (s): s is ActionableStep =>
              Boolean(s && typeof s.title === "string" && typeof s.description === "string")
          )
          .slice(0, 4)
      : [];

    return {
      overview:
        typeof parsed.overview === "string" && parsed.overview.trim()
          ? parsed.overview.trim()
          : fallback.overview,
      actionable_steps: steps.length > 0 ? steps : fallback.actionable_steps,
      encouragement:
        typeof parsed.encouragement === "string" && parsed.encouragement.trim()
          ? parsed.encouragement.trim()
          : fallback.encouragement,
      severity_level:
        parsed.severity_level === "SEVERE" ||
        parsed.severity_level === "MODERATE" ||
        parsed.severity_level === "MILD"
          ? parsed.severity_level
          : "MILD",
    };
  } catch (error) {
    console.error("Error generating session summary with Groq:", error);
    return buildFallbackSummary(topic, locale);
  }
};

export const TRANSLATE_BATCH_SIZE = 10;

export interface TranslateChatMessagesResult {
  items: Array<{ id: number | string; text: string }>;
  failedCount: number;
}

const translateSingleBatch = async (
  batch: Array<{ id: number | string; sender: string; text: string }>,
  targetLocale: "th" | "en",
  completionRunner?: ChatCompletionRunner
): Promise<Array<{ id: number | string; text: string }> | null> => {
  const targetLangName = targetLocale === "en" ? "English" : "Thai";
  const prompt = `Translate each message's "text" field into ${targetLangName}. Keep the same meaning, tone, and supportive counseling style (this is a mental-health support chatbot conversation; the bot's Thai name is "น้องมุกห่วงใย" and English name is "Nong Mook Huang Yai"). Do NOT translate if a message is already in ${targetLangName} — return it unchanged in that case. Return ONLY a JSON object: {"items": [{"id": number, "text": string}, ...]} with the same number of items and same ids, in the same order as input. Input messages:\n${JSON.stringify(batch.map((m) => ({ id: m.id, text: m.text })))}`;

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    {
      role: "system",
      content:
        "You are a precise translation engine for a Thai mental-health support chat app. Always return valid JSON only, no extra commentary.",
    },
    { role: "user", content: prompt },
  ];

  const raw = completionRunner
    ? await completionRunner(messages)
    : (
        await getGroqClient().chat.completions.create({
          model: "openai/gpt-oss-120b",
          messages: messages as any,
          temperature: 0.1,
          response_format: { type: "json_object" },
        })
      ).choices[0]?.message?.content || "{}";

  const parsed = JSON.parse(extractJsonString(raw));
  if (!Array.isArray(parsed.items) || parsed.items.length !== batch.length) {
    return null;
  }

  const byId = new Map<string, string>();
  for (const item of parsed.items) {
    if (item && item.id !== undefined && typeof item.text === "string" && item.text.trim()) {
      byId.set(String(item.id), item.text);
    }
  }

  const resolved: Array<{ id: number | string; text: string }> = [];
  for (let idx = 0; idx < batch.length; idx++) {
    const orig = batch[idx];
    const fromId = byId.get(String(orig.id));
    const fallbackItem = parsed.items[idx];
    const text =
      fromId ??
      (typeof fallbackItem?.text === "string" && fallbackItem.text.trim()
        ? fallbackItem.text
        : "");
    if (!text) {
      return null;
    }
    resolved.push({ id: orig.id, text });
  }

  return resolved;
};

export const translateChatMessages = async (
  messages: Array<{ id: number | string; sender: string; text: string }>,
  targetLocale: "th" | "en",
  completionRunner?: ChatCompletionRunner
): Promise<TranslateChatMessagesResult> => {
  if (messages.length === 0) return { items: [], failedCount: 0 };

  const allItems: Array<{ id: number | string; text: string }> = [];
  let failedCount = 0;

  for (let start = 0; start < messages.length; start += TRANSLATE_BATCH_SIZE) {
    const batch = messages.slice(start, start + TRANSLATE_BATCH_SIZE);
    let batchResult: Array<{ id: number | string; text: string }> | null = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        batchResult = await translateSingleBatch(batch, targetLocale, completionRunner);
        if (batchResult) break;
      } catch (error) {
        console.error(
          `Error translating chat messages batch (start=${start}, attempt=${attempt + 1}):`,
          error
        );
      }
    }

    if (batchResult) {
      allItems.push(...batchResult);
    } else {
      failedCount += batch.length;
      allItems.push(...batch.map((m) => ({ id: m.id, text: m.text })));
    }
  }

  return { items: allItems, failedCount };
};
