/**
 * คลังกิจกรรมดูแลใจ ("สิ่งเล็ก ๆ ที่ลองทำ") แบ่ง 3 กลุ่มตามคำแนะนำผู้เชี่ยวชาญ:
 * - PHYSICAL (ดูแลสุขภาพกาย)
 * - STRESS_RELIEF (ลดความเครียด)
 * - HANDS_ON (ลงมือทำด้วยตัวเองที่บ้าน — ไม่ใช่การบำบัดโดยนักบำบัด)
 *
 * แหล่งอ้างอิงหลัก:
 * - WHO: Doing What Matters in Times of Stress (2020), CC BY-NC-SA 3.0 IGO
 * - M: คู่มือการดูแลสุขภาพตามหลัก 3อ.2ส. สำหรับแกนนำสุขภาพ, กองสุขศึกษา กรมสนับสนุนบริการสุขภาพ กระทรวงสาธารณสุข
 * - D1: ชุดการ์ด "เทคนิคการคลายเครียดด้วยตัวเอง" กรมสุขภาพจิต (https://dmh-elibrary.org/items/show/1284)
 * - D2: โปสเตอร์ "เทคนิคการคลายเครียดด้วยตนเอง" ศูนย์สุขภาพจิตที่ 7 กรมสุขภาพจิต (https://dmh-elibrary.org/items/show/1288)
 * - D3: โปสเตอร์ "10 วิธีปฏิบัติเพื่อช่วยคลายเครียดในการทำงาน" กรมสุขภาพจิต (https://dmh-elibrary.org/items/show/1553)
 * - สถาบันกัลยาณ์ราชนครินทร์ กรมสุขภาพจิต ("นอนไม่หลับ ลองปรับนิสัยการเข้านอน")
 * - กรมอนามัย กระทรวงสาธารณสุข (การจัดการอนามัยสิ่งแวดล้อมสำหรับประชาชนทั่วไป พ.ศ. 2558)
 * - Arthritis Foundation ("Progressive Muscle Relaxation")
 * - A: คำแนะนำผู้เชี่ยวชาญ (อาจารย์ผึ้ง ประชุม 5 ธ.ค. 69 คลิป 3)
 */

import type { ChatTopicKey } from "../services/groqService";

export type ActivityScaleLevel = "LOW" | "MODERATE" | "HIGH" | "VERY_HIGH" | "GOOD" | "POOR";
export type ActivityGroup = "PHYSICAL" | "STRESS_RELIEF" | "HANDS_ON";

export interface ActivitySource {
  th: string;
  en: string;
  url: string;
  page?: string;
}

export interface ActivityMedia {
  label: string;
  labelEn?: string;
  url: string;
}

export interface RecommendedActivity {
  /** คีย์ไม่ซ้ำ ใช้อ้างอิงใน UserActivity.activityKey */
  key: string;
  group: ActivityGroup;
  nameTh: string;
  nameEn: string;
  /** วิธีทำแบบย่อ ทำได้ภายในไม่กี่นาที เหมาะกับการติ๊กรายวัน */
  howToTh: string;
  howToEn: string;
  source: ActivitySource;
  additionalSources?: ActivitySource[];
  media?: ActivityMedia[];
  suggestedTopics: ChatTopicKey[] | "all";
  suggestedLevels: ActivityScaleLevel[];
  /** true = คงไว้เพื่อแสดงผลประวัติเก่าเท่านั้น ไม่นำไปสุ่มหรือให้ AI เลือกใหม่ */
  legacyOnly?: boolean;
}

const WHO_DWM: ActivitySource = {
  th: "WHO: Doing What Matters in Times of Stress (2020)",
  en: "WHO: Doing What Matters in Times of Stress (2020)",
  url: "https://www.who.int/publications/i/item/9789240003927",
};

const DMH_POSTER_1553: ActivitySource = {
  th: 'โปสเตอร์ "10 วิธีปฏิบัติเพื่อช่วยคลายเครียดในการทำงาน" กรมสุขภาพจิต (ข้อ พักผ่อนหย่อนใจ)',
  en: '"10 Ways to Relieve Work Stress" poster, Department of Mental Health Thailand',
  url: "https://dmh-elibrary.org/items/show/1553",
};

const GALYA_SLEEP: ActivitySource = {
  th: '"นอนไม่หลับ ลองปรับนิสัยการเข้านอน" สถาบันกัลยาณ์ราชนครินทร์ กรมสุขภาพจิต',
  en: '"Can\'t sleep? Adjust your bedtime habits", Galya Rajanagarindra Institute, Department of Mental Health Thailand',
  url: "https://galya.dmh.go.th/main/%e0%b8%99%e0%b8%ad%e0%b8%99%e0%b8%94%e0%b8%b5-%e0%b8%a1%e0%b8%b5%e0%b8%aa%e0%b8%b8%e0%b8%82-sleep-hygiene-%e0%b8%81%e0%b8%b2%e0%b8%a3%e0%b8%99%e0%b8%ad%e0%b8%99-%e0%b9%80%e0%b8%9b%e0%b9%87%e0%b8%99/",
};

const ANAMAI_ENV_2558: ActivitySource = {
  th: "การจัดการอนามัยสิ่งแวดล้อมสำหรับประชาชนทั่วไป สำนักอนามัยสิ่งแวดล้อม กรมอนามัย กระทรวงสาธารณสุข พ.ศ. 2558 (หน้า 37)",
  en: "Managing Environmental Health for the Public in General, Bureau of Environmental Health, Department of Health, MOPH Thailand, 2015 (p. 37)",
  url: "https://env.anamai.moph.go.th/web-upload/migrated/files/env/n760_54685f4dbf0f741cf43c28a389ec45d1_a027.pdf",
  page: "37",
};

const MOPH_3O2S = (page: string): ActivitySource => ({
  th: `คู่มือการดูแลสุขภาพตามหลัก 3อ.2ส. กองสุขศึกษา กระทรวงสาธารณสุข (หน้า ${page})`,
  en: `3O2S Health Guide, Health Education Division, MOPH Thailand (p. ${page})`,
  url: "https://hss.moph.go.th/HssDepartment/file_reference/20230420933578458.pdf",
  page,
});

export const EXPERT_ADVICE: ActivitySource = {
  th: "คำแนะนำผู้เชี่ยวชาญด้านสุขภาพจิต (ประชุม 5 ธ.ค. 2569)",
  en: "Mental health advisor recommendation (Dec 5, 2026)",
  url: "",
};

const DMH_D1 = (page: string): ActivitySource => ({
  th: `ชุดการ์ด "เทคนิคการคลายเครียดด้วยตัวเอง" กรมสุขภาพจิต (หน้า ${page})`,
  en: `Self-help Stress Relief Cards, Department of Mental Health Thailand (p. ${page})`,
  url: "https://dmh-elibrary.org/items/show/1284",
  page,
});

const ARTHRITIS_PMR: ActivitySource = {
  th: 'Arthritis Foundation: "Progressive Muscle Relaxation" (ข้อควรระวัง: ข้ามส่วนที่เจ็บ)',
  en: 'Arthritis Foundation: "Progressive Muscle Relaxation" (caution: skip painful areas)',
  url: "https://www.arthritis.org/health-wellness/treatment/complementary-therapies/natural-therapies/progressive-muscle-relaxation",
};

export const ACTIVITIES: RecommendedActivity[] = [
  // ==================== 1. กิจกรรมเดิมจาก WHO (7 รายการ) ====================
  {
    key: "grounding_5senses",
    group: "STRESS_RELIEF",
    nameTh: "ตั้งหลัก (Grounding)",
    nameEn: "Grounding in the present moment",
    howToTh:
      "เมื่อรู้สึกถูกความคิดหรืออารมณ์พัดพาไป ลองชะลอตัวลง กดเท้าลงกับพื้นช้า ๆ สังเกตร่างกายตัวเอง แล้วมองไปรอบ ๆ สังเกตสิ่งที่เห็นและได้ยินสัก 2-3 อย่าง เพื่อพาใจกลับมาอยู่กับตอนนี้",
    howToEn:
      "When thoughts or feelings sweep you away, slow down, gently press your feet into the floor, notice your body, then look around and notice a few things you can see and hear to bring yourself back to the present.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "unhooking_notice_thought",
    group: "STRESS_RELIEF",
    nameTh: "ปล่อยวางจากความคิดยาก ๆ (Unhooking)",
    nameEn: "Unhooking from difficult thoughts",
    howToTh:
      "เมื่อความคิดหนัก ๆ ดึงคุณไป ลองสังเกตและเรียกชื่อมัน เช่น \"ฉันสังเกตว่ากำลังคิดว่า…\" แล้วค่อย ๆ หันกลับมาสนใจสิ่งที่ทำอยู่และคนที่อยู่ตรงหน้า",
    howToEn:
      "When a difficult thought pulls you in, notice it and name it — for example, \"I notice I'm having the thought that…\" — then gently refocus on what you're doing and who you're with.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "values_small_step",
    group: "HANDS_ON",
    nameTh: "ทำตามสิ่งที่คุณเชื่อมั่น (Acting on your values)",
    nameEn: "Acting on your values",
    howToTh:
      "เลือกสิ่งเล็ก ๆ หนึ่งอย่างที่ตรงกับสิ่งที่คุณให้ความสำคัญในชีวิต (เช่น การเรียน ความสัมพันธ์ สุขภาพ) แล้วลงมือทำแค่ขั้นแรกเล็ก ๆ วันนี้",
    howToEn:
      "Pick one thing that matters to you (studies, relationships, health) and take just one small first step toward it today.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "making_room_feelings",
    group: "STRESS_RELIEF",
    nameTh: "เปิดพื้นที่ให้ความรู้สึกยาก ๆ (Making room)",
    nameEn: "Making room for difficult feelings",
    howToTh:
      "ลองสังเกตความรู้สึกที่เกิดขึ้นตรง ๆ โดยไม่ต้องรีบผลักออกหรือเก็บกด แค่หายใจและบอกกับตัวเองว่ารู้สึกแบบนี้อยู่ได้ชั่วคราว",
    howToEn:
      "Notice the feeling that's showing up without rushing to push it away or suppress it — just breathe and let yourself know it's okay to feel this way for a while.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "engaging_fully",
    group: "STRESS_RELIEF",
    nameTh: "ทำสิ่งที่ทำอยู่อย่างเต็มที่ (Engaging)",
    nameEn: "Engaging fully in what you're doing",
    howToTh:
      "เลือกกิจกรรมหนึ่งอย่างที่ทำอยู่แล้ววันนี้ (กินข้าว เดิน อาบน้ำ) แล้วลองใส่ใจกับทุกขั้นตอนของมันอย่างเต็มที่ ไม่เร่งรีบหรือทำสองอย่างพร้อมกัน",
    howToEn:
      "Pick one thing you're already doing today (eating, walking, showering) and give it your full attention, step by step, without rushing or multitasking.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "being_kind_self",
    group: "STRESS_RELIEF",
    nameTh: "ใจดีกับตัวเอง (Being kind)",
    nameEn: "Being kind to yourself",
    howToTh:
      "ลองพูดกับตัวเองในคำที่คุณจะพูดกับเพื่อนที่กำลังลำบาก แทนคำตำหนิตัวเอง และทำสิ่งเล็ก ๆ หนึ่งอย่างที่ดูแลตัวเองวันนี้",
    howToEn:
      "Try talking to yourself the way you'd talk to a friend who's struggling, instead of self-criticism, and do one small thing today that takes care of yourself.",
    source: WHO_DWM,
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "being_kind_others",
    group: "HANDS_ON",
    nameTh: "ใจดีกับคนรอบตัว (Being kind to others)",
    nameEn: "Being kind to someone around you",
    howToTh:
      "ลองทำสิ่งเล็ก ๆ ที่ใจดีให้คนรอบตัวหนึ่งคนวันนี้ เช่น ทักทาย ขอบคุณ หรือถามว่าเขาเป็นอย่างไร",
    howToEn:
      "Do one small kind thing for someone around you today — a greeting, a thank-you, or simply asking how they're doing.",
    source: WHO_DWM,
    suggestedTopics: ["friends", "family", "love"],
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },

  // ==================== 2. กิจกรรมเดิม 6 รายการ (อัปเกรดแหล่งกรมสุขภาพจิต/กรมอนามัย + วิดีโอ) ====================
  {
    key: "deep_breathing",
    group: "STRESS_RELIEF",
    nameTh: "ฝึกหายใจเข้าออกลึก ๆ",
    nameEn: "Slow, deep breathing",
    howToTh:
      "นั่งให้สบาย ไม่เกร็งไหล่ วางมือไว้ที่ท้องและอก เริ่มจากหายใจเข้าออกยาว ๆ 3 ครั้ง แล้วหายใจเข้าลึก ๆ ให้ท้องพองออก นับ 1–4 กลั้นไว้ 1–2 วินาที แล้วหายใจออกยาว ๆ ให้ท้องแฟบลง นับ 1–6 ไม่ต้องตั้งใจมากจนตัวเกร็ง",
    howToEn:
      "Sit comfortably with relaxed shoulders, one hand on your belly and one on your chest. Start with 3 long breaths. Then breathe in deeply so your belly rises for a count of 4, hold for 1–2 seconds, and breathe out slowly so your belly falls for a count of 6. Don't try too hard — it can make your body tense.",
    source: DMH_D1("3"),
    media: [
      {
        label: "เทคนิคการหายใจคลายเครียด (กรมสุขภาพจิต)",
        labelEn: "Stress-relief breathing technique (DMH)",
        url: "https://www.youtube.com/watch?v=zl4WWbE44nQ",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "progressive_muscle_relaxation",
    group: "STRESS_RELIEF",
    nameTh: "ผ่อนคลายกล้ามเนื้อทีละส่วน",
    nameEn: "Progressive muscle relaxation",
    howToTh:
      "เกร็งกล้ามเนื้อส่วนใดส่วนหนึ่ง (เช่น มือ หรือไหล่) ไว้สัก 3-5 วินาที แล้วค่อย ๆ ผ่อนคลายช้า ๆ สัก 10-15 วินาที ทำสลับไปตามส่วนต่าง ๆ ของร่างกาย ถ้าส่วนไหนเจ็บหรือบาดเจ็บอยู่ ให้ข้ามส่วนนั้น",
    howToEn:
      "Tense one muscle group (like your hands or shoulders) for 3–5 seconds, then slowly release and relax for 10–15 seconds. Repeat for a few muscle groups. Skip any area that hurts or is injured.",
    source: DMH_D1("4"),
    additionalSources: [ARTHRITIS_PMR],
    media: [
      {
        label: "การผ่อนคลายกล้ามเนื้อ (กรมสุขภาพจิต)",
        labelEn: "Progressive muscle relaxation (DMH)",
        url: "https://www.youtube.com/watch?v=YaJlJ6MroNE",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "short_meditation",
    group: "STRESS_RELIEF",
    nameTh: "นั่งสมาธิสั้น ๆ",
    nameEn: "A short sitting meditation",
    howToTh:
      "นั่งหลังตรง มองตรง วางเท้าราบกับพื้น วางมือบนตัก แล้วหลับตา หายใจเข้าออกยาว ๆ 5 ครั้งให้รู้สึกถึงลมหายใจชัดขึ้น จากนั้นหายใจตามปกติ และสังเกตลมหายใจตรงจุดที่รู้สึกชัดที่สุดต่อเนื่องประมาณ 1 นาที ถ้ามีความคิดเข้ามา ให้รู้ตัวแล้วปล่อยไป ไม่คิดตาม แล้วหายใจเข้าออกยาว ๆ 1–2 ครั้งเพื่อกลับมาที่ลมหายใจ",
    howToEn:
      "Sit upright facing forward, feet flat on the floor and hands on your lap, then close your eyes. Take 5 long breaths so you can feel your breath clearly, then breathe normally and keep noticing it where you feel it most, for about 1 minute. When a thought comes up, notice it and let it go without following it, then take 1–2 long breaths to come back to your breath.",
    source: DMH_D1("5"),
    media: [
      {
        label: "การฝึกสมาธิ (กรมสุขภาพจิต)",
        labelEn: "Guided meditation (DMH)",
        url: "https://www.youtube.com/watch?v=3rfj_NkD0Kc",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
  },
  {
    key: "enjoyable_activity",
    group: "STRESS_RELIEF",
    nameTh: "ทำกิจกรรมที่ชอบสักนิด",
    nameEn: "Do a small activity you enjoy",
    howToTh:
      "เลือกกิจกรรมเล็ก ๆ ที่คุณชอบและทำได้ตอนนี้ เช่น ฟังเพลง วาดรูป เดินเล่น หรือทำอาหารง่าย ๆ ให้เวลากับมันสัก 10-15 นาที",
    howToEn:
      "Pick a small activity you enjoy and can do right now — listening to music, drawing, taking a walk, or cooking something simple — and spend 10–15 minutes on it.",
    source: DMH_POSTER_1553,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "tidy_small_space",
    group: "HANDS_ON",
    nameTh: "จัดพื้นที่รอบตัวให้น่าอยู่ขึ้นนิดหนึ่ง",
    nameEn: "Tidy up a small space around you",
    howToTh:
      "เลือกมุมเล็ก ๆ ที่คุณใช้บ่อย (โต๊ะเรียน เตียง) จัดให้เป็นระเบียบสักเล็กน้อยภายใน 10 นาที",
    howToEn:
      "Pick one small space you use often (a desk, your bed) and tidy it up a little within 10 minutes.",
    source: ANAMAI_ENV_2558,
    suggestedTopics: ["study", "sleep", "self"],
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "wind_down_before_sleep",
    group: "STRESS_RELIEF",
    nameTh: "ผ่อนคลายก่อนเข้านอน",
    nameEn: "Wind down before bedtime",
    howToTh:
      "ก่อนนอนสัก 15-20 นาที ลองงดดูหน้าจอมือถือ หายใจลึก ๆ 2-3 รอบ หรือฟังเสียงเบา ๆ ที่ช่วยให้สงบ",
    howToEn:
      "About 15–20 minutes before bed, try stepping away from screens, take a few slow deep breaths, or listen to calming, quiet sound.",
    source: GALYA_SLEEP,
    suggestedTopics: ["sleep"],
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
  },

  // ==================== 3. กิจกรรมใหม่ข้อ 4.6 (13 รายการ) ====================
  // กลุ่ม PHYSICAL (ดูแลสุขภาพกาย)
  {
    key: "brisk_walk",
    group: "PHYSICAL",
    nameTh: "เดินเร็วหรือวิ่งเบา ๆ",
    nameEn: "Brisk walk or light jog",
    howToTh: "ขยับร่างกายต่อเนื่อง 10–30 นาที",
    howToEn: "Keep your body moving continuously for 10–30 minutes.",
    source: MOPH_3O2S("3, 22"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },
  {
    key: "move_daily",
    group: "PHYSICAL",
    nameTh: "ขยับตัวระหว่างวัน",
    nameEn: "Stay active during the day",
    howToTh: "ทำงานบ้าน ถูพื้น ยกของ เดินขึ้นบันได นับเป็นการขยับได้",
    howToEn: "Housework, mopping, carrying things, or taking the stairs all count as daily movement.",
    source: MOPH_3O2S("22"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "colorful_veg",
    group: "PHYSICAL",
    nameTh: "เพิ่มผักผลไม้หลากสี",
    nameEn: "Add colorful fruits or vegetables",
    howToTh: "เพิ่มผักหรือผลไม้สีต่างกันในมื้อนี้อย่างน้อย 1 อย่าง",
    howToEn: "Add at least one colorful fruit or vegetable to your meal today.",
    source: MOPH_3O2S("3, 13"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "less_sweet_salty",
    group: "PHYSICAL",
    nameTh: "ลดหวาน มัน เค็ม วันนี้",
    nameEn: "Cut back on sugar, oil, or salt today",
    howToTh: "เลือกเครื่องดื่มไม่หวาน หรือเติมเครื่องปรุงน้อยลง 1 มื้อ",
    howToEn: "Choose an unsweetened drink or use less seasoning in one meal today.",
    source: MOPH_3O2S("13"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },

  // กลุ่ม STRESS_RELIEF (ลดความเครียด)
  {
    key: "favorite_music",
    group: "STRESS_RELIEF",
    nameTh: "ฟังเพลงที่ชอบ",
    nameEn: "Listen to your favorite music",
    howToTh: "เปิดเพลงที่ชอบสัก 2–3 เพลง ฟังโดยไม่ทำอย่างอื่นไปด้วย",
    howToEn: "Play 2–3 favorite songs and listen without multitasking.",
    source: MOPH_3O2S("3"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },
  {
    key: "sing_along",
    group: "STRESS_RELIEF",
    nameTh: "ร้องเพลงตาม",
    nameEn: "Sing along to a song",
    howToTh: "ร้องเพลงที่ชอบออกเสียงสัก 1 เพลง",
    howToEn: "Sing along out loud to one song you like.",
    source: MOPH_3O2S("3"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "watch_show",
    group: "STRESS_RELIEF",
    nameTh: "ดูหนังหรือการ์ตูนที่ชอบ",
    nameEn: "Watch a favorite movie or cartoon",
    howToTh: "ดูเรื่องที่ทำให้ยิ้มได้สัก 1 ตอน แล้วพักสายตา",
    howToEn: "Watch one episode of something that makes you smile, then rest your eyes.",
    source: EXPERT_ADVICE,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "talk_friend",
    group: "STRESS_RELIEF",
    nameTh: "คุยกับคนที่ไว้ใจ",
    nameEn: "Chat with someone you trust",
    howToTh: "ทักหรือโทรหาเพื่อนหรือคนในบ้านที่ไว้ใจสัก 5 นาที",
    howToEn: "Message or call a trusted friend or family member for about 5 minutes.",
    source: MOPH_3O2S("3"),
    suggestedTopics: ["friends", "family", "love", "self"],
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },

  // กลุ่ม HANDS_ON (ลงมือทำด้วยตัวเองที่บ้าน)
  {
    key: "grow_plant",
    group: "HANDS_ON",
    nameTh: "ปลูกหรือรดน้ำต้นไม้",
    nameEn: "Water or care for a plant",
    howToTh: "ดูแลต้นไม้ใกล้ตัว 1 กระถาง รดน้ำ ถอนใบเหลือง",
    howToEn: "Care for one nearby plant — water it or trim yellow leaves.",
    source: MOPH_3O2S("3, 22"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "pet_time",
    group: "HANDS_ON",
    nameTh: "ใช้เวลากับสัตว์เลี้ยง",
    nameEn: "Spend time with a pet",
    howToTh: "เล่นหรือดูแลสัตว์เลี้ยงสัก 10 นาที (ถ้ามี)",
    howToEn: "Play with or care for a pet for about 10 minutes (if you have one).",
    source: MOPH_3O2S("3"),
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "draw_color",
    group: "HANDS_ON",
    nameTh: "วาดรูปหรือระบายสี",
    nameEn: "Draw or color freely",
    howToTh: "วาดหรือระบายสีอะไรก็ได้ 10 นาที ไม่ต้องสวย",
    howToEn: "Spend 10 minutes drawing or coloring anything you like — it doesn't need to be neat.",
    source: EXPERT_ADVICE,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },
  {
    key: "play_music",
    group: "HANDS_ON",
    nameTh: "เล่นดนตรี",
    nameEn: "Play an instrument or tap a rhythm",
    howToTh: "เล่นเครื่องดนตรีที่มี หรือเคาะจังหวะตามเพลงที่ชอบ",
    howToEn: "Play any instrument you have, or tap along to the rhythm of a favorite song.",
    source: EXPERT_ADVICE,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "GOOD"],
  },
  {
    key: "nature_walk",
    group: "HANDS_ON",
    nameTh: "ออกไปอยู่กับธรรมชาติ",
    nameEn: "Spend time outdoors in nature",
    howToTh: "เดินในที่ที่มีต้นไม้ สวน หรือริมน้ำ สัก 10 นาที",
    howToEn: "Take a 10-minute walk near trees, a park, or water.",
    source: EXPERT_ADVICE,
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },

  // ==================== 4. กิจกรรมกรมสุขภาพจิตข้อ 4.8 ====================
  // 3 key dmh_* ด้านล่างคงไว้แบบ legacyOnly เพื่อแสดงประวัติที่อาจมีเท่านั้น (ใช้ 3 key เดิมข้างบนแทน)
  {
    key: "dmh_breathing",
    group: "STRESS_RELIEF",
    nameTh: "ฝึกหายใจคลายเครียด",
    nameEn: "Stress-relief breathing exercise (DMH)",
    howToTh: "ดูวิดีโอของกรมสุขภาพจิต แล้วหายใจตามช้า ๆ สักไม่กี่นาที",
    howToEn: "Watch the Department of Mental Health video and follow the slow breathing steps for a few minutes.",
    source: DMH_D1("3"),
    media: [
      {
        label: "เทคนิคการหายใจคลายเครียด (กรมสุขภาพจิต)",
        labelEn: "Stress-relief breathing technique (DMH)",
        url: "https://www.youtube.com/watch?v=zl4WWbE44nQ",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
    legacyOnly: true,
  },
  {
    key: "dmh_muscle_relax",
    group: "STRESS_RELIEF",
    nameTh: "ผ่อนคลายกล้ามเนื้อ",
    nameEn: "Progressive muscle relaxation (DMH)",
    howToTh: "ดูวิดีโอแล้วเกร็งและคลายกล้ามเนื้อตามทีละส่วน",
    howToEn: "Follow the video to gently tense and relax each muscle group one by one.",
    source: DMH_D1("4"),
    media: [
      {
        label: "การผ่อนคลายกล้ามเนื้อ (กรมสุขภาพจิต)",
        labelEn: "Progressive muscle relaxation (DMH)",
        url: "https://www.youtube.com/watch?v=YaJlJ6MroNE",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
    legacyOnly: true,
  },
  {
    key: "dmh_meditation",
    group: "STRESS_RELIEF",
    nameTh: "ฝึกสมาธิ",
    nameEn: "Guided meditation (DMH)",
    howToTh: "หาที่เงียบ นั่งสบาย ๆ แล้วทำตามวิดีโอ",
    howToEn: "Find a quiet spot, sit comfortably, and follow along with the video.",
    source: DMH_D1("5"),
    media: [
      {
        label: "การฝึกสมาธิ (กรมสุขภาพจิต)",
        labelEn: "Guided meditation (DMH)",
        url: "https://www.youtube.com/watch?v=3rfj_NkD0Kc",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["MODERATE", "HIGH", "VERY_HIGH", "POOR"],
    legacyOnly: true,
  },
  {
    key: "dmh_qigong",
    group: "STRESS_RELIEF",
    nameTh: "บริหารกาย-จิตแบบชี่กง",
    nameEn: "Qigong mind-body exercise (DMH)",
    howToTh: "ทำท่าตามวิดีโอวันละ 1 ตอน (มี 6 ตอน)",
    howToEn: "Follow one episode per day from the 6-part Qigong video series.",
    source: DMH_D1("6–11"),
    media: [
      {
        label: "ตอน 1 ประวัติความเป็นมา",
        labelEn: "Ep. 1 Introduction",
        url: "https://www.youtube.com/watch?v=3naqEmm56pI",
      },
      {
        label: "ตอน 2 ฝึกการหายใจ",
        labelEn: "Ep. 2 Breathing practice",
        url: "https://www.youtube.com/watch?v=0UYoV6KzcCg",
      },
      {
        label: "ตอน 3 ท่าที่ 1 ปรับลมปราณ",
        labelEn: "Ep. 3 Pose 1",
        url: "https://www.youtube.com/watch?v=Kv5SB38vg5Q",
      },
      {
        label: "ตอน 4 ท่าที่ 2 ยืดอกขยายทรวง",
        labelEn: "Ep. 4 Pose 2",
        url: "https://www.youtube.com/watch?v=xXahAw9LTgw",
      },
      {
        label: "ตอน 5 ท่าที่ 3 อินทรีทะยานฟ้า",
        labelEn: "Ep. 5 Pose 3",
        url: "https://www.youtube.com/watch?v=3iQ1CaRJJ50",
      },
      {
        label: "ตอน 6 ท่าที่ 4 ลมปราณข่านกายา",
        labelEn: "Ep. 6 Pose 4",
        url: "https://www.youtube.com/watch?v=emGKLHO86IE",
      },
    ],
    suggestedTopics: "all",
    suggestedLevels: ["LOW", "MODERATE", "HIGH", "GOOD", "POOR"],
  },
];

export const ACTIVE_ACTIVITIES: RecommendedActivity[] = ACTIVITIES.filter(
  (a) => !a.legacyOnly
);

export const getActivityByKey = (key: string): RecommendedActivity | undefined =>
  ACTIVITIES.find((a) => a.key === key);
