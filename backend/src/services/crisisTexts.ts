export const CRISIS_FALLBACK_REPLY: Readonly<{ th: string; en: string }> = {
  th: "น้องมุกห่วงใยรับรู้ว่าตอนนี้คุณกำลังเผชิญความรู้สึกที่หนักและเจ็บปวดมากจริง ๆ และไม่อยากให้คุณต้องผ่านช่วงเวลานี้ตามลำพังนะคะ",
  en: "I can hear how heavy and painful things feel for you right now, and I don't want you to go through this alone.",
};

export const CRISIS_HOTLINE_NOTICE: Readonly<{ th: string; en: string }> = {
  th: "หากต้องการความช่วยเหลือเร่งด่วน ติดต่อสายด่วนสุขภาพจิต 1323 (โทรฟรี ตลอด 24 ชั่วโมง)",
  en: "If you need urgent support, please contact the Mental Health Hotline at 1323 (toll-free, 24/7).",
};

export const CRISIS_FULL_FALLBACK: Readonly<{ th: string; en: string }> = {
  th: `${CRISIS_FALLBACK_REPLY.th}\n\n${CRISIS_HOTLINE_NOTICE.th}`,
  en: `${CRISIS_FALLBACK_REPLY.en}\n\n${CRISIS_HOTLINE_NOTICE.en}`,
};

export interface LocalizableChatMessage {
  id: number | string;
  sender: string;
  text: string;
}

export interface LocalizedMessagesResult {
  items: Array<{ id: number | string; text: string }>;
  failedCount: number;
}

export type TranslateMessagesFn = (
  messages: LocalizableChatMessage[],
  targetLocale: "th" | "en"
) => Promise<LocalizedMessagesResult>;

const stripTrailingHotlineNotice = (
  text: string
): { body: string; hadHotline: boolean } => {
  const trimmed = (text || "").trim();
  for (const notice of [CRISIS_HOTLINE_NOTICE.th, CRISIS_HOTLINE_NOTICE.en]) {
    if (trimmed.endsWith(notice)) {
      const body = trimmed.slice(0, trimmed.length - notice.length).trim();
      return { body, hadHotline: true };
    }
  }
  return { body: trimmed, hadHotline: false };
};

/**
 * Translates chat messages while bypassing AI for fixed crisis fallback messages
 * and preserving exact localized 1323 hotline notices on crisis bot replies.
 */
export const localizeChatMessagesWithCrisisRules = async (
  inputMessages: readonly LocalizableChatMessage[],
  targetLocale: "th" | "en",
  translateFn: TranslateMessagesFn
): Promise<LocalizedMessagesResult> => {
  const directResults = new Map<string, string>();
  const hotlineMessageIds = new Set<string>();
  const toTranslate: LocalizableChatMessage[] = [];

  for (const msg of inputMessages) {
    const idKey = String(msg.id);
    const isBot = String(msg.sender).toUpperCase() === "BOT";
    const trimmed = (msg.text || "").trim();

    if (isBot) {
      if (
        trimmed === CRISIS_FULL_FALLBACK.th ||
        trimmed === CRISIS_FULL_FALLBACK.en
      ) {
        directResults.set(idKey, CRISIS_FULL_FALLBACK[targetLocale]);
        continue;
      }
      if (
        trimmed === CRISIS_FALLBACK_REPLY.th ||
        trimmed === CRISIS_FALLBACK_REPLY.en
      ) {
        directResults.set(idKey, CRISIS_FALLBACK_REPLY[targetLocale]);
        continue;
      }

      const { body, hadHotline } = stripTrailingHotlineNotice(trimmed);
      if (hadHotline) {
        if (
          body === CRISIS_FALLBACK_REPLY.th ||
          body === CRISIS_FALLBACK_REPLY.en
        ) {
          directResults.set(idKey, CRISIS_FULL_FALLBACK[targetLocale]);
          continue;
        }
        hotlineMessageIds.add(idKey);
        if (!body) {
          directResults.set(idKey, CRISIS_HOTLINE_NOTICE[targetLocale]);
          continue;
        }
        toTranslate.push({ ...msg, text: body });
        continue;
      }
    }

    toTranslate.push(msg);
  }

  const translatedMap = new Map<string, string>();
  let failedCount = 0;
  if (toTranslate.length > 0) {
    const translated = await translateFn(toTranslate, targetLocale);
    failedCount = translated.failedCount;
    for (const item of translated.items) {
      translatedMap.set(String(item.id), item.text);
    }
  }

  const items = inputMessages.map((msg) => {
    const idKey = String(msg.id);
    if (directResults.has(idKey)) {
      return { id: msg.id, text: directResults.get(idKey)! };
    }
    const baseText = (translatedMap.get(idKey) ?? msg.text).trim();
    if (hotlineMessageIds.has(idKey)) {
      return {
        id: msg.id,
        text: `${baseText}\n\n${CRISIS_HOTLINE_NOTICE[targetLocale]}`,
      };
    }
    return { id: msg.id, text: baseText };
  });

  return { items, failedCount };
};
