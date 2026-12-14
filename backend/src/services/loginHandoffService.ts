import crypto from "crypto";

/**
 * In-memory one-time login handoff code store (used when opening a chat page in Microsoft Edge
 * from Chrome on Windows without putting JWT/refreshToken in the URL).
 *
 * Note: Render runs a single backend instance. If the server restarts while a code is pending,
 * the in-memory code disappears and the user simply falls back to signing in manually (acceptable).
 */
export const HANDOFF_TTL_SEC = 120;
const HANDOFF_TTL_MS = HANDOFF_TTL_SEC * 1000;
const MAX_HANDOFF_ENTRIES = 1000;

interface HandoffEntry {
  userId: number;
  expiresAt: number;
}

const handoffStore = new Map<string, HandoffEntry>();

const purgeExpired = (now: number): void => {
  for (const [key, entry] of handoffStore.entries()) {
    if (now > entry.expiresAt) {
      handoffStore.delete(key);
    }
  }
};

export const createHandoffCode = (userId: number, now: number = Date.now()): string => {
  purgeExpired(now);

  while (handoffStore.size >= MAX_HANDOFF_ENTRIES) {
    const oldestKey = handoffStore.keys().next().value;
    if (oldestKey === undefined) break;
    handoffStore.delete(oldestKey);
  }

  const code = crypto.randomBytes(32).toString("base64url");
  handoffStore.set(code, {
    userId,
    expiresAt: now + HANDOFF_TTL_MS,
  });
  return code;
};

export const redeemHandoffCode = (
  code: string,
  now: number = Date.now()
): number | null => {
  if (typeof code !== "string" || !code) {
    return null;
  }

  const entry = handoffStore.get(code);
  if (!entry) {
    return null;
  }

  // One-time use: always delete immediately whether valid or expired
  handoffStore.delete(code);

  if (now > entry.expiresAt) {
    return null;
  }

  return entry.userId;
};

export const clearHandoffStoreForTest = (): void => {
  handoffStore.clear();
};
