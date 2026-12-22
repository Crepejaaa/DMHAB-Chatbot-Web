import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAccountDeletion } from "./accountDeletion";

test("R37a: rejects missing or blank password with 400", () => {
  for (const password of [undefined, null, "", "   ", 123456]) {
    const decision = evaluateAccountDeletion({
      password,
      user: { role: "USER", passwordHash: "$2b$10$hash" },
      passwordMatches: true,
      authoredArticleCount: 0,
    });
    assert.deepEqual(decision, {
      allowed: false,
      status: 400,
      error: "กรุณากรอกรหัสผ่านเพื่อยืนยัน",
    });
  }
});

test("R37a: rejects missing user or missing passwordHash with 404", () => {
  const missingUser = evaluateAccountDeletion({
    password: "secret-password",
    user: null,
    passwordMatches: false,
    authoredArticleCount: 0,
  });
  assert.deepEqual(missingUser, {
    allowed: false,
    status: 404,
    error: "ไม่พบผู้ใช้งานนี้",
  });

  const missingHash = evaluateAccountDeletion({
    password: "secret-password",
    user: { role: "USER", passwordHash: null },
    passwordMatches: false,
    authoredArticleCount: 0,
  });
  assert.deepEqual(missingHash, {
    allowed: false,
    status: 404,
    error: "ไม่พบผู้ใช้งานนี้",
  });
});

test("R37a: rejects incorrect password with 400 (not 401/403)", () => {
  const decision = evaluateAccountDeletion({
    password: "wrong-password",
    user: { role: "USER", passwordHash: "$2b$10$hash" },
    passwordMatches: false,
    authoredArticleCount: 0,
  });
  assert.deepEqual(decision, {
    allowed: false,
    status: 400,
    error: "รหัสผ่านไม่ถูกต้อง",
  });
});

test("R37a: rejects ADMIN role from database with 400", () => {
  const decision = evaluateAccountDeletion({
    password: "admin-password",
    user: { role: "ADMIN", passwordHash: "$2b$10$hash" },
    passwordMatches: true,
    authoredArticleCount: 0,
  });
  assert.deepEqual(decision, {
    allowed: false,
    status: 400,
    error: "บัญชีแอดมินลบเองไม่ได้",
  });
});

test("R37a: rejects user with authored articles with 409", () => {
  const decision = evaluateAccountDeletion({
    password: "user-password",
    user: { role: "USER", passwordHash: "$2b$10$hash" },
    passwordMatches: true,
    authoredArticleCount: 2,
  });
  assert.deepEqual(decision, {
    allowed: false,
    status: 409,
    error: "ลบบัญชีไม่ได้ เพราะยังมีบทความที่บัญชีนี้เป็นผู้เขียน",
  });
});

test("R37a: allows deletion for regular user with valid password and no authored articles", () => {
  const decision = evaluateAccountDeletion({
    password: "user-password",
    user: { role: "USER", passwordHash: "$2b$10$hash" },
    passwordMatches: true,
    authoredArticleCount: 0,
  });
  assert.deepEqual(decision, { allowed: true });
});
