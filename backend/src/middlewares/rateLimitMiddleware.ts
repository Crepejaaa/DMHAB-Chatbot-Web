import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import type { Request } from "express";

type MaybeAuthReq = Request & { user?: { userId?: number | string } };

export const chatRateLimitKey = (req: MaybeAuthReq): string => {
  const userId = req.user?.userId;
  if (userId !== undefined && userId !== null && String(userId).trim() !== "") {
    return `user:${userId}`;
  }
  return ipKeyGenerator(req.ip || "");
};

export const loginRateLimitKey = (req: Request): string => {
  const ipPart = ipKeyGenerator(req.ip || "");
  const rawEmail = (req.body as { email?: unknown } | undefined)?.email;
  const normalizedEmail =
    typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  return `${ipPart}:${normalizedEmail}`;
};

export const registerRateLimitKey = (req: Request): string =>
  ipKeyGenerator(req.ip || "");

// 1. Rate limiter เดิมสำหรับ forgot-password, reset-password, change-password (คงเดิม: 10 / 15 นาที ต่อ IP)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "คุณพยายามเข้าสู่ระบบหรือสมัครสมาชิกบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่อีกครั้ง",
  },
  statusCode: 429,
});

// 2. Rate limiter สำหรับ Login (10 ครั้ง / 15 นาที ต่อ IP + อีเมล)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 10,
  keyGenerator: loginRateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "คุณพยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่อีกครั้ง",
  },
  statusCode: 429,
});

// 3. Rate limiter สำหรับ Register (50 ครั้ง / 1 ชั่วโมง ต่อ IP)
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 ชั่วโมง
  max: 50,
  keyGenerator: registerRateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "คุณพยายามสมัครสมาชิกบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้ง",
  },
  statusCode: 429,
});

// 4. Rate limiter สำหรับ API แชทบอท AI (20 ครั้ง / 1 นาที ต่อ user:<userId>)
export const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 นาที
  max: 20,
  keyGenerator: chatRateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "คุณส่งข้อความเร็วเกินไป กรุณารอ 1 นาทีแล้วลองส่งใหม่อีกครั้ง",
  },
  statusCode: 429,
});

export const handoffCreateRateLimitKey = chatRateLimitKey;

export const handoffRedeemRateLimitKey = (req: Request): string =>
  `handoff:${ipKeyGenerator(req.ip || "")}`;

// 5. Rate limiter สำหรับสร้างรหัสส่งต่อ Edge (30 ครั้ง / 15 นาที ต่อ user:<userId>)
// แยกจาก authLimiter เพื่อไม่ให้การขอรหัสใหม่ทุก 110 วินาทีไปนับรวมกับ forgot/reset/change-password
export const handoffCreateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 30,
  keyGenerator: handoffCreateRateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "HANDOFF_RATE_LIMITED",
  },
  statusCode: 429,
});

// 6. Rate limiter สำหรับแลกรหัสส่งต่อ Edge (60 ครั้ง / 15 นาที ต่อ handoff:<ip>)
// แยกจาก authLimiter เพื่อไม่ให้ผู้ใช้ในเครือข่าย Wi-Fi เดียวกันบล็อกการลืมรหัสผ่านของคนอื่น
export const handoffRedeemLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 60,
  keyGenerator: handoffRedeemRateLimitKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "HANDOFF_RATE_LIMITED",
  },
  statusCode: 429,
});
