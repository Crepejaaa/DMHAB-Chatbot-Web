import { Response } from "express";
import prisma from "../prismaClient";
import {
  buildLevelGuidance,
  buildOpeningInstruction,
  generateChatResponse,
  generateSessionSummary,
  getLocalizedGreeting,
  getTopicConfig,
  hasCrisisSignal,
  isValidTopic,
  translateChatMessages,
  AIResponse,
  SessionSummaryResult,
} from "../services/groqService";
import {
  buildFollowUpActivityContext,
  buildScaleContextForAI,
  buildScaleQuestionPayload,
  determineSessionMode,
  getPreviousEndedSessionActivities,
  getSessionScaleResult,
} from "../services/scaleFlowService";
import { OPENING_LIMITS } from "../data/scales";
import { AuthRequest } from "../middlewares/authMiddleware";
import {
  ChatAccessResult,
  checkUserChatAccess,
  parseTestResultInterpretation,
} from "../services/assessmentAccessService";
import { mapChipsToCards, validateChipIds } from "../data/topicChips";
import {
  DassSummaryForPrompt,
  suggestTopicsWithAi,
} from "../services/topicSuggestService";
import { assignActivitiesForEndedSession } from "../services/activityAssignService";
import {
  CRISIS_FALLBACK_REPLY,
  CRISIS_HOTLINE_NOTICE,
  localizeChatMessagesWithCrisisRules,
} from "../services/crisisTexts";
import {
  mentionsProfessional,
  NO_INVITE_FALLBACK_EN,
  NO_INVITE_FALLBACK_TH,
  NO_INVITE_INSTRUCTION_EN,
  NO_INVITE_INSTRUCTION_TH,
  NO_INVITE_RETRY_EN,
  NO_INVITE_RETRY_TH,
  shouldBlockProfessionalInvite,
} from "../services/professionalInvite";
import {
  BREATHING_RETRY_EN,
  BREATHING_RETRY_TH,
  mentionsUnsourcedBreathing,
} from "../services/breathingGuard";

type AllowedChatAccess = Extract<ChatAccessResult, { allowed: true }>;

const enforceChatAccess = async (
  userId: number,
  res: Response
): Promise<AllowedChatAccess | null> => {
  const access = await checkUserChatAccess(userId);
  if (access.allowed === true) {
    return access;
  }
  if ("target" in access) {
    res.status(403).json({ error: access.code, target: access.target });
    return null;
  }
  res.status(403).json({ error: access.code });
  return null;
};

// GET /api/chat/access — ตรวจสอบสิทธิ์เข้าใช้งานแชทตามผลประเมิน DASS-21 / PHQ-A
export const getChatAccess = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await checkUserChatAccess(userId);
    if (access.allowed === true) {
      res.json({
        allowed: true,
        chatLevel: access.chatLevel,
        dassRetakeDue: Boolean(access.dassRetakeDue),
        lastDassAt: access.lastDassAt ?? null,
      });
      return;
    }

    if ("target" in access) {
      res.json({ allowed: false, error: access.code, target: access.target });
      return;
    }

    res.json({ allowed: false, error: access.code });
  } catch (error) {
    console.error("Error in getChatAccess:", error);
    res.status(500).json({ error: "ไม่สามารถตรวจสอบสิทธิ์การเข้าใช้งานแชทได้" });
  }
};

// POST /api/chat/topic-suggest — แนะนำหัวข้อแชทจากชิปความเครียด (ไม่เก็บชิปลง DB และไม่ log ชิป/ผลจัดอันดับ)
export const suggestChatTopic = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    const chips = validateChipIds(req.body?.chips);
    if (!chips) {
      res.status(400).json({ error: "รายการตัวเลือกไม่ถูกต้อง" });
      return;
    }

    const cards = mapChipsToCards(chips);
    if (cards.length === 0) {
      res.json({ cards: [] });
      return;
    }
    if (cards.length === 1) {
      res.json({ cards, ranking: cards });
      return;
    }

    const locale: "th" | "en" = req.body?.locale === "en" ? "en" : "th";

    const testResults = await prisma.testResult.findMany({
      where: { userId },
      select: { totalScore: true, interpretation: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    let dassSummary: DassSummaryForPrompt = {
      depression: null,
      anxiety: null,
      stress: null,
    };
    for (const row of testResults) {
      const parsed = parseTestResultInterpretation(row.interpretation, row.totalScore);
      if (parsed.kind === "DASS21") {
        dassSummary = {
          depression: parsed.depressionSeverity,
          anxiety: parsed.anxietySeverity,
          stress: parsed.stressSeverity,
        };
        break;
      }
    }

    const suggestion = await suggestTopicsWithAi({
      chips,
      dassSummary,
      locale,
    });

    res.json(suggestion);
  } catch {
    res.status(500).json({ error: "ไม่สามารถแนะนำหัวข้อการสนทนาได้" });
  }
};

export const MAX_CHAT_MESSAGE_CHARS = 1000;

const LEGACY_SUMMARY_LABELS: Record<string, string> = {
  STRESS: "พูดคุยสำรวจความเครียดสะสมและการดูแลใจเบื้องต้น",
  SLEEP: "พูดคุยสำรวจเรื่องการนอนหลับและการพักผ่อน",
  BURNOUT: "พูดคุยสำรวจความเหนื่อยล้าทางอารมณ์และภาระสะสม",
  NONE: "พูดคุยรับฟังความรู้สึกและดูแลใจประจำวัน",
};

const formatLocalizedDate = (isoOrDate: string | Date, locale: "th" | "en"): string => {
  const dateObj = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(dateObj);
};

const getOpeningBounds = (mode: string | null | undefined) => {
  if (mode === "FOLLOW_UP") {
    return OPENING_LIMITS.FOLLOW_UP;
  }
  return OPENING_LIMITS.FIRST;
};

const parseStoredSummary = (
  rawSummary: string | null | undefined,
  topic?: string | null
): { summaryText: string | null; summaryDetail: SessionSummaryResult | null } => {
  if (!rawSummary) {
    return { summaryText: null, summaryDetail: null };
  }

  try {
    const parsed = JSON.parse(rawSummary) as Partial<SessionSummaryResult>;
    if (parsed && typeof parsed.overview === "string") {
      const detail: SessionSummaryResult = {
        overview: parsed.overview,
        actionable_steps: Array.isArray(parsed.actionable_steps) ? parsed.actionable_steps : [],
        encouragement:
          typeof parsed.encouragement === "string"
            ? parsed.encouragement
            : "ขอบคุณที่แวะมาพักใจกับน้องมุกห่วงใยนะคะ",
        severity_level:
          parsed.severity_level === "SEVERE" ||
          parsed.severity_level === "MODERATE" ||
          parsed.severity_level === "MILD"
            ? parsed.severity_level
            : "MILD",
      };
      return { summaryText: detail.overview, summaryDetail: detail };
    }
  } catch {
    // กรณีเป็นข้อความธรรมดาจากข้อมูลเก่าก่อนอัปเกรด
  }

  const readable =
    LEGACY_SUMMARY_LABELS[rawSummary] ||
    rawSummary ||
    `สรุปการพูดคุยเรื่อง${getTopicConfig(topic).labelTh}`;

  return {
    summaryText: readable,
    summaryDetail: {
      overview: readable,
      actionable_steps: [
        {
          title: "หยุดพักหายใจและสังเกตความรู้สึกตัวเอง",
          description: "ให้เวลาตัวเองได้พักสั้น ๆ โดยไม่ต้องเร่งรัดหรือตำหนิความรู้สึกที่เกิดขึ้นค่ะ",
        },
      ],
      encouragement: "น้องมุกห่วงใยพร้อมเป็นพื้นที่ปลอดภัยรับฟังคุณเสมอนะคะ",
      severity_level: "MILD",
    },
  };
};

// 6.1 POST /api/chat/sessions — เริ่ม session ใหม่พร้อม topic และตัดสินโหมด FIRST / FOLLOW_UP / CHAT_ONLY
export const startChatSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    const { topic, locale: rawLocale } = req.body;
    const locale: "th" | "en" = rawLocale === "en" ? "en" : "th";
    if (!isValidTopic(topic)) {
      res.status(400).json({
        error: "กรุณาเลือกหัวข้อการสนทนาที่ถูกต้อง (love, study, work, family, money, friends, self, sleep)",
      });
      return;
    }

    const {
      mode,
      lastResult,
      nextFollowUpDate,
      previousSessionDate,
      previousActivities = [],
    } = await determineSessionMode(userId, topic);
    // ตัดแบบวัดในแชทออกทั้งหมด — เริ่มที่ FREE_CHAT ทันที
    const phase = "FREE_CHAT";
    const greetingText = getLocalizedGreeting(topic, locale);

    let initialBotText = greetingText;
    if (mode === "FOLLOW_UP" && previousSessionDate) {
      const formattedDate = formatLocalizedDate(previousSessionDate, locale);
      const checkedList = previousActivities.filter((a) => a.checkedDays > 0);
      if (checkedList.length > 0) {
        const activitySummary = checkedList
          .map((a) =>
            locale === "en"
              ? `"${a.nameEn}" (${a.checkedDays} day${a.checkedDays > 1 ? "s" : ""})`
              : `"${a.nameTh}" (${a.checkedDays} วัน)`
          )
          .join(locale === "en" ? ", " : " และ ");
        initialBotText =
          locale === "en"
            ? `Welcome back! Since our last chat on ${formattedDate}, I noticed you checked off ${activitySummary}. How have things been going, and how did those activities feel for you?`
            : `ยินดีต้อนรับกลับค่ะ จากครั้งก่อนเมื่อวันที่ ${formattedDate} น้องมุกเห็นว่าคุณได้ลองทำกิจกรรม ${activitySummary} ไปแล้วด้วย ช่วงที่ผ่านมาเป็นอย่างไรบ้างคะ ทำกิจกรรมแล้วรู้สึกอย่างไรบ้างเล่าให้น้องมุกฟังได้เลยนะคะ`;
      } else if (previousActivities.length > 0) {
        const names = previousActivities
          .map((a) => (locale === "en" ? `"${a.nameEn}"` : `"${a.nameTh}"`))
          .join(locale === "en" ? ", " : " และ ");
        initialBotText =
          locale === "en"
            ? `Welcome back! Since our last chat on ${formattedDate}, how have things been going for you? Did you get a chance to try ${names}?`
            : `ยินดีต้อนรับกลับค่ะ จากครั้งก่อนเมื่อวันที่ ${formattedDate} ช่วงที่ผ่านมาเป็นอย่างไรบ้างคะ ได้ลองทำกิจกรรม ${names} บ้างไหมคะ เล่าให้น้องมุกฟังได้เสมอเลยนะคะ`;
      } else {
        initialBotText =
          locale === "en"
            ? `Welcome back! Since our last chat on ${formattedDate}, how have things been going for you recently?`
            : `ยินดีต้อนรับกลับค่ะ จากครั้งก่อนเมื่อวันที่ ${formattedDate} ช่วงที่ผ่านมาเป็นอย่างไรบ้างคะ เล่าให้น้องมุกฟังได้เลยนะคะ`;
      }
    } else if (mode === "CHAT_ONLY" && nextFollowUpDate) {
      const formattedNextDate = formatLocalizedDate(nextFollowUpDate, locale);
      initialBotText =
        locale === "en"
          ? `${greetingText}\n\nYour next 14-day follow-up for this topic is on ${formattedNextDate}.`
          : `${greetingText}\n\nรอบติดตามผลครั้งถัดไปของหัวข้อนี้คือวันที่ ${formattedNextDate} นะคะ`;
    }

    const session = await prisma.chatSession.create({
      data: {
        userId,
        topic,
        mode,
        phase,
        openingTurns: 0,
      },
    });

    const botMessage = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: "BOT",
        message: initialBotText,
      },
    });

    const opening = null;

    res.status(201).json({
      session: {
        id: session.id,
        topic: session.topic,
        status: "IN_PROGRESS",
        createdAt: session.createdAt,
      },
      mode,
      phase,
      opening,
      lastResult,
      nextFollowUpDate,
      messages: [
        {
          id: botMessage.id,
          sender: botMessage.sender,
          text: botMessage.message,
          timestamp: botMessage.createdAt,
        },
      ],
    });
  } catch (error) {
    console.error("Error in startChatSession:", error);
    res.status(500).json({ error: "ไม่สามารถเริ่มต้นเซสชันการสนทนาได้" });
  }
};

// GET /api/chat/sessions/history — คืนลิสต์ session ทั้งหมดของ user สำหรับหน้าประวัติ
export const getChatSessionsHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const sessions = await prisma.chatSession.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { messages: true, answers: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    const formatted = sessions.map((s: any) => {
      const { summaryText, summaryDetail } = parseStoredSummary(s.summary, s.topic);
      const lastMsg = s.messages?.[0]?.message || "";
      return {
        id: s.id,
        topic: s.topic || null,
        mode: s.mode ?? null,
        phase: s.phase ?? "FREE_CHAT",
        status: s.summary ? "COMPLETED" : "IN_PROGRESS",
        createdAt: s.createdAt,
        overallMood: s.overallMood || null,
        summary: summaryText,
        summaryDetail,
        lastMessage: lastMsg,
        messageCount: s._count?.messages ?? 0,
        answerCount: s._count?.answers ?? 0,
      };
    });

    res.status(200).json({ sessions: formatted });
  } catch (error) {
    console.error("Error in getChatSessionsHistory:", error);
    res.status(500).json({ error: "ไม่สามารถดึงประวัติการสนทนาได้" });
  }
};

// 6.6 GET /api/chat/sessions/:id — คืนรายละเอียดเซสชัน (รองรับทั้งเซสชันแบบเดิมและเซสชันแบบใหม่)
export const getChatSessionById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }

    const session = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        answers: { orderBy: { questionNo: "asc" } },
      },
    });

    if (!session) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนานี้" });
      return;
    }

    const locale: "th" | "en" = req.query?.locale === "en" ? "en" : "th";
    const isCompleted = Boolean(session.summary);
    const { summaryText, summaryDetail } = parseStoredSummary(session.summary, session.topic);

    const formattedMessages = session.messages.map((msg: any) => ({
      id: msg.id,
      sender: msg.sender,
      text: msg.message,
      timestamp: msg.createdAt,
    }));

    const formattedAnswers = session.answers.map((ans: any) => ({
      id: ans.id,
      questionNo: ans.questionNo,
      questionText: ans.questionText,
      answerText: ans.answerText,
      score: ans.score,
      scaleKey: ans.scaleKey ?? null,
      createdAt: ans.createdAt,
    }));

    // เซสชันแบบเดิม (mode เป็น null)
    if (!session.mode) {
      res.status(200).json({
        session: {
          id: session.id,
          topic: session.topic,
          status: isCompleted ? "COMPLETED" : "IN_PROGRESS",
          createdAt: session.createdAt,
          overallMood: session.overallMood,
          summary: summaryText,
          summaryDetail,
          feedbackRating: session.feedbackRating ?? null,
          feedbackAt: session.feedbackAt ?? null,
        },
        mode: null,
        phase: "FREE_CHAT",
        currentQuestionNo: null,
        totalQuestions: 5,
        currentQuestion: null,
        answers: formattedAnswers,
        messages: formattedMessages,
      });
      return;
    }

    // เซสชันแบบใหม่
    const bounds = getOpeningBounds(session.mode);
    const opening =
      session.mode === "CHAT_ONLY"
        ? null
        : {
            turns: session.openingTurns ?? 0,
            min: bounds.min,
            max: bounds.max,
          };

    const currentPhase = session.phase || "FREE_CHAT";
    const scaleAnswersCount = session.answers.filter((a: any) => a.scaleKey !== null).length;
    const question =
      currentPhase === "SCALE"
        ? buildScaleQuestionPayload(scaleAnswersCount + 1, locale)
        : null;

    const result = await getSessionScaleResult(
      {
        id: session.id,
        userId: session.userId,
        topic: session.topic,
        mode: session.mode,
      },
      locale
    );

    let nextFollowUpDate: string | null = result ? result.nextFollowUpDate : null;
    if (!nextFollowUpDate && session.mode === "CHAT_ONLY" && session.topic) {
      const modeCheck = await determineSessionMode(userId, session.topic);
      nextFollowUpDate = modeCheck.nextFollowUpDate;
    }

    res.status(200).json({
      session: {
        id: session.id,
        topic: session.topic,
        status: isCompleted ? "COMPLETED" : "IN_PROGRESS",
        createdAt: session.createdAt,
        overallMood: session.overallMood,
        summary: summaryText,
        summaryDetail,
        feedbackRating: session.feedbackRating ?? null,
        feedbackAt: session.feedbackAt ?? null,
      },
      mode: session.mode,
      phase: currentPhase,
      opening,
      question,
      result,
      nextFollowUpDate,
      answers: formattedAnswers,
      messages: formattedMessages,
    });
  } catch (error) {
    console.error("Error in getChatSessionById:", error);
    res.status(500).json({ error: "ไม่สามารถดึงข้อมูลเซสชันได้" });
  }
};

// GET /api/chat/sessions/:id/messages?locale=th|en — คืนข้อความแชทที่แปลตาม locale ที่ขอ (ใช้ตอนผู้ใช้สลับภาษากลางบทสนทนา)
export const getLocalizedMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }
    const locale: "th" | "en" = req.query?.locale === "en" ? "en" : "th";

    const session = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!session) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนานี้" });
      return;
    }

    const inputMessages = session.messages.map((m: any) => ({
      id: m.id,
      sender: m.sender,
      text: m.message,
    }));
    const { items: translated, failedCount } = await localizeChatMessagesWithCrisisRules(
      inputMessages,
      locale,
      translateChatMessages
    );
    const translatedMap = new Map(translated.map((t) => [Number(t.id), t.text]));

    const formattedMessages = session.messages.map((msg: any) => ({
      id: msg.id,
      sender: msg.sender,
      text: translatedMap.get(Number(msg.id)) ?? msg.message,
      timestamp: msg.createdAt,
    }));

    res.status(200).json({
      messages: formattedMessages,
      translationIncomplete: failedCount > 0,
    });
  } catch (error) {
    console.error("Error in getLocalizedMessages:", error);
    res.status(500).json({ error: "ไม่สามารถแปลข้อความได้" });
  }
};

// 6.3 POST /api/chat/sessions/:id/scale/start — เริ่มทำแบบวัด 10 ข้อ
export const startScale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    res.status(410).json({ error: "IN_CHAT_SCALE_REMOVED" });
    return;
  } catch (error) {
    console.error("Error in startScale:", error);
    res.status(500).json({ error: "ไม่สามารถเริ่มแบบวัดได้" });
  }
};

// 6.4 POST /api/chat/sessions/:id/scale/decline — ขอคุยต่อยังไม่ทำแบบวัด
export const declineScale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    res.status(410).json({ error: "IN_CHAT_SCALE_REMOVED" });
    return;
  } catch (error) {
    console.error("Error in declineScale:", error);
    res.status(500).json({ error: "ไม่สามารถดำเนินการต่อได้" });
  }
};

// 6.5 POST /api/chat/sessions/:id/scale/answer — ตอบแบบวัดทีละข้อ (1..10)
export const answerScale = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    res.status(410).json({ error: "IN_CHAT_SCALE_REMOVED" });
    return;
  } catch (error) {
    console.error("Error in answerScale:", error);
    res.status(500).json({ error: "ไม่สามารถบันทึกคำตอบแบบวัดได้" });
  }
};

// 6.7 POST /api/chat/sessions/:id/end — จบ session ให้ Groq สรุป+ให้คำแนะนำตามหัวข้อ บันทึกลง summary
export const endChatSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }

    const session = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        answers: { orderBy: { questionNo: "asc" } },
      },
    });

    if (!session) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนานี้" });
      return;
    }

    const locale: "th" | "en" = req.body?.locale === "en" ? "en" : "th";

    // ดึงผลแบบวัด (ถ้ามี — กรณีจบตอน phase = SCALE ที่ตอบไม่ครบ จะไม่มี ScaleResult และไม่ต้องสร้าง)
    const result = await getSessionScaleResult(
      {
        id: session.id,
        userId: session.userId,
        topic: session.topic,
        mode: session.mode,
      },
      locale
    );

    // หากเคยสรุปเป็น JSON ไว้แล้ว และภาษาตรงกับ locale ที่ร้องขอ คืนค่าเดิมได้ทันที
    if (session.summary) {
      const existing = parseStoredSummary(session.summary, session.topic);
      if (existing.summaryDetail && session.summary.trim().startsWith("{")) {
        const isStoredThai = /[\u0E00-\u0E7F]/.test(existing.summaryDetail.overview);
        const wantsThai = locale === "th";
        if (isStoredThai === wantsThai) {
          const assignedActivities = await assignActivitiesForEndedSession(
            userId,
            session.id,
            session.topic,
            session.messages.map((m: any) => ({
              sender: String(m.sender),
              message: m.message,
            }))
          );
          res.status(200).json({
            sessionId: session.id,
            topic: session.topic,
            status: "COMPLETED",
            summary: existing.summaryText,
            summaryDetail: {
              ...existing.summaryDetail,
              recommendedActivities: assignedActivities,
            },
            assignedActivities,
            result: null,
            feedbackRating: session.feedbackRating ?? null,
          });
          return;
        }
      }
    }

    const mappedMessages = session.messages.map((m: any) => ({
      sender: String(m.sender),
      message: m.message,
    }));

    const [summaryResult, assignedActivities] = await Promise.all([
      generateSessionSummary(
        session.topic,
        session.answers.map((a: any) => ({
          questionNo: a.questionNo,
          questionText: a.questionText,
          answerText: a.answerText,
        })),
        mappedMessages,
        locale
      ),
      assignActivitiesForEndedSession(userId, session.id, session.topic, mappedMessages),
    ]);

    const finalMood =
      session.overallMood === "SEVERE" ? "SEVERE" : summaryResult.severity_level;

    await prisma.chatSession.update({
      where: { id: session.id },
      data: {
        summary: JSON.stringify(summaryResult),
        overallMood: finalMood,
      },
    });

    res.status(200).json({
      sessionId: session.id,
      topic: session.topic,
      status: "COMPLETED",
      summary: summaryResult.overview,
      summaryDetail: {
        ...summaryResult,
        recommendedActivities: assignedActivities,
      },
      assignedActivities,
      result: null,
      feedbackRating: session.feedbackRating ?? null,
    });
  } catch (error) {
    console.error("Error in endChatSession:", error);
    res.status(500).json({ error: "ไม่สามารถจบและสรุปการสนทนาได้" });
  }
};

// PATCH /api/chat/sessions/:id/feedback — บันทึกคะแนนความพึงพอใจหลังจบเซสชัน (HELPFUL | SOMEWHAT | NOT_HELPFUL)
export const submitSessionFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }
    const { rating } = req.body as { rating?: string };
    const allowed = ["HELPFUL", "SOMEWHAT", "NOT_HELPFUL"];
    if (!rating || !allowed.includes(rating)) {
      res.status(400).json({ error: "ค่า rating ไม่ถูกต้อง" });
      return;
    }
    const session = await prisma.chatSession.findFirst({ where: { id: sessionId, userId } });
    if (!session) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนานี้" });
      return;
    }
    await prisma.chatSession.update({
      where: { id: sessionId },
      data: { feedbackRating: rating, feedbackAt: new Date() },
    });
    res.status(200).json({ sessionId, feedbackRating: rating });
  } catch (error) {
    console.error("Error in submitSessionFeedback:", error);
    res.status(500).json({ error: "ไม่สามารถบันทึกความคิดเห็นได้" });
  }
};

// DELETE /api/chat/sessions/:id — ลบ session (cascade ลบ ChatMessage, ChatAnswer, ScaleResult)
export const deleteChatSession = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const sessionId = Number(req.params.id);
    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }

    const existing = await prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
    });

    if (!existing) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนานี้" });
      return;
    }

    await prisma.chatSession.delete({
      where: { id: sessionId },
    });

    res.status(200).json({
      message: "ลบประวัติการสนทนาเรียบร้อยแล้ว",
      id: sessionId,
    });
  } catch (error) {
    console.error("Error in deleteChatSession:", error);
    res.status(500).json({ error: "ไม่สามารถลบประวัติการสนทนาได้" });
  }
};

// GET /api/chat/sessions — ดึงประวัติการสนทนาของ Session ล่าสุดที่ยังดำเนินการอยู่ (คงไว้เพื่อความเข้ากันได้)
export const getUserChatSessions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const activeSession = await prisma.chatSession.findFirst({
      where: { userId, summary: null },
      orderBy: { createdAt: "desc" },
    });

    if (!activeSession) {
      res.status(200).json({ messages: [] });
      return;
    }

    const dbMessages = await prisma.chatMessage.findMany({
      where: { sessionId: activeSession.id },
      orderBy: { createdAt: "asc" },
    });

    const formattedMessages = dbMessages.map((msg: { sender: any; message: any; createdAt: any }) => ({
      sender: msg.sender,
      text: msg.message,
      timestamp: msg.createdAt,
    }));

    res.status(200).json({
      sessionId: activeSession.id,
      topic: activeSession.topic,
      messages: formattedMessages,
    });
  } catch (error) {
    console.error("Error in getUserChatSessions:", error);
    res.status(500).json({ error: "ไม่สามารถดึงข้อมูลแชทได้" });
  }
};

const buildCrisisFallbackAIResponse = (locale: "th" | "en"): AIResponse => ({
  reply_message: CRISIS_FALLBACK_REPLY[locale],
  assessment_status: "IN_PROGRESS",
  severity_level: "SEVERE",
  suggested_category: "STRESS",
  ready_for_scale: false,
});

const appendCrisisHotlineNotice = (replyText: string, locale: "th" | "en"): string => {
  const sanitized = (replyText || "").trim();
  const hotlineLine = CRISIS_HOTLINE_NOTICE[locale];
  return `${sanitized}\n\n${hotlineLine}`;
};

const generateGuardedChatResponse = async (params: {
  sessionId: number;
  chatLevel: 1 | 2 | 3;
  crisisDetected: boolean;
  userMessage: string;
  aiMessages: { role: "system" | "user" | "assistant"; content: string }[];
  topic?: string | null;
  locale: "th" | "en";
  baseExtraSystem?: string;
}): Promise<AIResponse> => {
  const {
    sessionId,
    chatLevel,
    crisisDetected,
    userMessage,
    aiMessages,
    topic,
    locale,
    baseExtraSystem,
  } = params;

  let blockInvite = false;
  if (chatLevel === 3 && !crisisDetected) {
    const [allBotMessages, userTurnCount] = await Promise.all([
      prisma.chatMessage.findMany({
        where: { sessionId, sender: "BOT" },
        select: { message: true },
      }),
      prisma.chatMessage.count({
        where: { sessionId, sender: "USER" },
      }),
    ]);

    blockInvite = shouldBlockProfessionalInvite({
      level: chatLevel,
      userTurnCount,
      botMessages: allBotMessages.map((m: { message: string }) => m.message),
      userMessage,
    });
  }

  const noInviteInstruction =
    locale === "en" ? NO_INVITE_INSTRUCTION_EN : NO_INVITE_INSTRUCTION_TH;
  const effectiveExtraSystem = blockInvite
    ? [baseExtraSystem, noInviteInstruction].filter(Boolean).join("\n\n")
    : baseExtraSystem;

  const aiResponse = await generateChatResponse(
    aiMessages,
    topic,
    locale,
    effectiveExtraSystem
  );

  if (blockInvite && mentionsProfessional(aiResponse.reply_message)) {
    const retryInstruction =
      locale === "en" ? NO_INVITE_RETRY_EN : NO_INVITE_RETRY_TH;
    const retryExtraSystem = [effectiveExtraSystem, retryInstruction]
      .filter(Boolean)
      .join("\n\n");

    let resolvedProfessional = false;
    try {
      const retried = await generateChatResponse(
        aiMessages,
        topic,
        locale,
        retryExtraSystem
      );
      if (!mentionsProfessional(retried.reply_message)) {
        aiResponse.reply_message = retried.reply_message;
        resolvedProfessional = true;
      } else {
        console.warn(
          `Level 3 professional invite persisted after retry in session ${sessionId}; using fallback reply.`
        );
      }
    } catch (retryErr) {
      console.warn(
        `Level 3 professional invite retry failed in session ${sessionId}; using fallback reply.`,
        retryErr
      );
    }

    if (!resolvedProfessional) {
      aiResponse.reply_message =
        locale === "en" ? NO_INVITE_FALLBACK_EN : NO_INVITE_FALLBACK_TH;
    }
  }

  if (!crisisDetected && mentionsUnsourcedBreathing(aiResponse.reply_message)) {
    const breathingRetryInstruction =
      locale === "en" ? BREATHING_RETRY_EN : BREATHING_RETRY_TH;
    const breathingRetryExtraSystem = [effectiveExtraSystem, breathingRetryInstruction]
      .filter(Boolean)
      .join("\n\n");

    let resolvedBreathing = false;
    try {
      const retried = await generateChatResponse(
        aiMessages,
        topic,
        locale,
        breathingRetryExtraSystem
      );
      if (
        !mentionsUnsourcedBreathing(retried.reply_message) &&
        (!blockInvite || !mentionsProfessional(retried.reply_message))
      ) {
        aiResponse.reply_message = retried.reply_message;
        resolvedBreathing = true;
      } else {
        console.warn(
          `Unsourced breathing method persisted after retry in session ${sessionId}; using fallback reply.`
        );
      }
    } catch (retryErr) {
      console.warn(
        `Unsourced breathing retry failed in session ${sessionId}; using fallback reply.`,
        retryErr
      );
    }

    if (!resolvedBreathing) {
      aiResponse.reply_message =
        locale === "en" ? NO_INVITE_FALLBACK_EN : NO_INVITE_FALLBACK_TH;
    }
  }

  return aiResponse;
};

// 6.2 POST /api/chat — ส่งข้อความสนทนา (รองรับทั้ง OPENING, OFFER, FREE_CHAT และเซสชันแบบเดิม)
export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = Number(req.user?.userId);
    const {
      message,
      sessionId: rawSessionId,
      topic: rawTopic,
      locale: rawLocale,
    } = req.body;
    const locale: "th" | "en" = rawLocale === "en" ? "en" : "th";

    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const access = await enforceChatAccess(userId, res);
    if (!access) {
      return;
    }

    const levelGuidance = buildLevelGuidance(access.chatLevel);

    const trimmedMessage = typeof message === "string" ? message.trim() : "";
    if (!trimmedMessage) {
      res.status(400).json({ error: "กรุณาระบุข้อความ" });
      return;
    }

    if (Array.from(trimmedMessage).length > MAX_CHAT_MESSAGE_CHARS) {
      res.status(400).json({ error: "MESSAGE_TOO_LONG", max: MAX_CHAT_MESSAGE_CHARS });
      return;
    }

    if (rawSessionId === undefined || rawSessionId === null || rawSessionId === "") {
      res.status(400).json({ error: "SESSION_ID_REQUIRED" });
      return;
    }

    const parsedId = Number(rawSessionId);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      res.status(400).json({ error: "รหัสเซสชันไม่ถูกต้อง" });
      return;
    }
    const session = await prisma.chatSession.findFirst({
      where: { id: parsedId, userId },
      include: { answers: { orderBy: { questionNo: "asc" } } },
    });
    if (!session) {
      res.status(404).json({ error: "ไม่พบเซสชันการสนทนา" });
      return;
    }

    if (session.summary) {
      res.status(400).json({ error: "การสนทนานี้สิ้นสุดลงแล้ว กรุณาเริ่มบทสนทนาใหม่" });
      return;
    }

    // ตัดแบบวัดในแชทออกแล้ว — ไม่บล็อก phase SCALE เดิม
    // บันทึกข้อความของ USER ลง ChatMessage
    const savedUserMsg = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: "USER",
        message: trimmedMessage,
      },
    });

    const crisisDetected = hasCrisisSignal(trimmedMessage);

    const chatHistory = await prisma.chatMessage.findMany({
      where: { sessionId: session.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    const orderedHistory = chatHistory.reverse();

    // =========================================================
    // กรณีที่ 1: เซสชันแบบเดิม (mode เป็น null)
    // =========================================================
    if (!session.mode) {
      const existingAnswers: any[] = Array.isArray(session.answers) ? session.answers : [];
      const aiMessages: { role: "system" | "user" | "assistant"; content: string }[] = [];

      if (session.topic && isValidTopic(session.topic) && existingAnswers.length > 0) {
        const topicConfig = getTopicConfig(session.topic);
        const contextLines = existingAnswers
          .map((a: any) =>
            locale === "en"
              ? `Q${a.questionNo} (${a.questionText}): ${a.answerText}`
              : `ข้อ ${a.questionNo} (${a.questionText}): ${a.answerText}`
          )
          .join("\n");
        aiMessages.push({
          role: "user",
          content:
            locale === "en"
              ? `[User Initial Context — Topic: ${topicConfig.key}]\n${contextLines}\n\nPlease listen empathetically, reflect the user's feelings warmly on this topic, and continue the conversation naturally in English only.`
              : `[บริบทเริ่มต้นของผู้ใช้ — หัวข้อ: ${topicConfig.labelTh}]\n${contextLines}\n\nกรุณารับฟัง สะท้อนความรู้สึกอย่างอบอุ่นตามหัวข้อนี้ และชวนพูดคุยต่ออย่างเป็นธรรมชาติ`,
        });
        aiMessages.push({
          role: "assistant",
          content: JSON.stringify({
            reply_message:
              locale === "en"
                ? "Understood. Nong Mook Huang Yai is ready to listen and reflect your feelings warmly in English."
                : "รับทราบค่ะ น้องมุกห่วงใยพร้อมรับฟังและสะท้อนความรู้สึกอย่างอบอุ่นค่ะ",
            assessment_status: "IN_PROGRESS",
            severity_level: "PENDING",
            suggested_category: "NONE",
          }),
        });
      }

      for (const msg of orderedHistory) {
        aiMessages.push({
          role: String(msg.sender) === "USER" ? "user" : "assistant",
          content: msg.message,
        });
      }

      let aiResponse: AIResponse;
      try {
        aiResponse = await generateGuardedChatResponse({
          sessionId: session.id,
          chatLevel: access.chatLevel,
          crisisDetected,
          userMessage: trimmedMessage,
          aiMessages,
          topic: session.topic,
          locale,
          baseExtraSystem: levelGuidance,
        });
      } catch (groqErr) {
        if (crisisDetected) {
          aiResponse = buildCrisisFallbackAIResponse(locale);
        } else {
          throw groqErr;
        }
      }

      if (crisisDetected) {
        aiResponse.severity_level = "SEVERE";
        aiResponse.reply_message = appendCrisisHotlineNotice(aiResponse.reply_message, locale);
      }

      const savedBotMsg = await prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          sender: "BOT",
          message: aiResponse.reply_message,
        },
      });

      if (aiResponse.severity_level && aiResponse.severity_level !== "PENDING") {
        await prisma.chatSession.update({
          where: { id: session.id },
          data: {
            overallMood: aiResponse.severity_level,
          },
        });
      }

      res.status(200).json({
        reply: aiResponse.reply_message,
        userMessageId: savedUserMsg.id,
        botMessageId: savedBotMsg.id,
        sessionId: session.id,
        mode: null,
        phase: "FREE_CHAT",
        crisis: crisisDetected,
        assessment_status: "IN_PROGRESS",
        severity_level: aiResponse.severity_level,
      });
      return;
    }

    // =========================================================
    // แชทปกติ (FREE_CHAT — ตัดแบบวัด ST-5/WHO-5 ในแชทออกแล้ว)
    // หากเป็นโหมด FOLLOW_UP (ครบ 14 วัน) จะส่งบริบทกิจกรรมที่ติ๊กจากเซสชันก่อนให้ AI
    // =========================================================
    const aiMessages: { role: "system" | "user" | "assistant"; content: string }[] = [];

    let extraSystemInstruction: string | undefined;
    if (session.mode === "FOLLOW_UP" && session.topic) {
      const prevInfo = await getPreviousEndedSessionActivities(
        session.userId,
        session.topic,
        session.id
      );
      extraSystemInstruction = buildFollowUpActivityContext(prevInfo.activities, locale);
    }

    for (const msg of orderedHistory) {
      aiMessages.push({
        role: String(msg.sender) === "USER" ? "user" : "assistant",
        content: msg.message,
      });
    }

    const combinedExtraSystem = [extraSystemInstruction, levelGuidance]
      .filter(Boolean)
      .join("\n\n");

    let aiResponse: AIResponse;
    try {
      aiResponse = await generateGuardedChatResponse({
        sessionId: session.id,
        chatLevel: access.chatLevel,
        crisisDetected,
        userMessage: trimmedMessage,
        aiMessages,
        topic: session.topic,
        locale,
        baseExtraSystem: combinedExtraSystem,
      });
    } catch (groqErr) {
      if (crisisDetected) {
        aiResponse = buildCrisisFallbackAIResponse(locale);
      } else {
        throw groqErr;
      }
    }

    if (crisisDetected) {
      aiResponse.severity_level = "SEVERE";
      aiResponse.reply_message = appendCrisisHotlineNotice(aiResponse.reply_message, locale);
    }

    const savedBotMsg = await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        sender: "BOT",
        message: aiResponse.reply_message,
      },
    });

    if (aiResponse.severity_level && aiResponse.severity_level !== "PENDING") {
      await prisma.chatSession.update({
        where: { id: session.id },
        data: {
          overallMood: aiResponse.severity_level,
        },
      });
    }

    res.status(200).json({
      reply: aiResponse.reply_message,
      userMessageId: savedUserMsg.id,
      botMessageId: savedBotMsg.id,
      sessionId: session.id,
      mode: session.mode,
      phase: "FREE_CHAT",
      crisis: crisisDetected,
      assessment_status: "IN_PROGRESS",
      severity_level: aiResponse.severity_level,
    });
  } catch (error) {
    console.error("Chat API Error Details:", error);
    res.status(500).json({ error: "เกิดข้อผิดพลาดในการเชื่อมต่อแชทบอท" });
  }
};
