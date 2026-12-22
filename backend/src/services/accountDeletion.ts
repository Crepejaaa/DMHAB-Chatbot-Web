export interface AccountDeletionDecision {
  allowed: boolean;
  status?: number;
  error?: string;
}

export interface AccountDeletionInput {
  password: unknown;
  user: {
    role: string;
    passwordHash: string | null;
  } | null;
  passwordMatches: boolean;
  authoredArticleCount: number;
}

export function validateDeletePassword(password: unknown): AccountDeletionDecision {
  if (typeof password !== "string" || password.trim().length === 0) {
    return {
      allowed: false,
      status: 400,
      error: "กรุณากรอกรหัสผ่านเพื่อยืนยัน",
    };
  }
  return { allowed: true };
}

export function evaluateAccountDeletion(input: AccountDeletionInput): AccountDeletionDecision {
  const passwordCheck = validateDeletePassword(input.password);
  if (!passwordCheck.allowed) {
    return passwordCheck;
  }

  if (!input.user || !input.user.passwordHash) {
    return {
      allowed: false,
      status: 404,
      error: "ไม่พบผู้ใช้งานนี้",
    };
  }

  if (!input.passwordMatches) {
    return {
      allowed: false,
      status: 400,
      error: "รหัสผ่านไม่ถูกต้อง",
    };
  }

  if (input.user.role === "ADMIN") {
    return {
      allowed: false,
      status: 400,
      error: "บัญชีแอดมินลบเองไม่ได้",
    };
  }

  if (input.authoredArticleCount > 0) {
    return {
      allowed: false,
      status: 409,
      error: "ลบบัญชีไม่ได้ เพราะยังมีบทความที่บัญชีนี้เป็นผู้เขียน",
    };
  }

  return { allowed: true };
}
