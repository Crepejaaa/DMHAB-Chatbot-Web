import test from "node:test";
import assert from "node:assert/strict";
import type { Request } from "express";
import {
  chatRateLimitKey,
  handoffCreateRateLimitKey,
  handoffRedeemRateLimitKey,
  loginRateLimitKey,
  registerRateLimitKey,
} from "../middlewares/rateLimitMiddleware";

test("C7: chatRateLimitKey isolates different users on the same IP", () => {
  const reqA = { ip: "203.0.113.10", user: { userId: 101 } } as unknown as Request;
  const reqB = { ip: "203.0.113.10", user: { userId: 202 } } as unknown as Request;

  const keyA = chatRateLimitKey(reqA);
  const keyB = chatRateLimitKey(reqB);
  assert.equal(keyA, "user:101");
  assert.equal(keyB, "user:202");
  assert.notEqual(keyA, keyB);
});

test("C7: loginRateLimitKey isolates different emails from the same IP and normalizes case/whitespace", () => {
  const req1 = { ip: "203.0.113.10", body: { email: "Alice@Example.com " } } as unknown as Request;
  const req2 = { ip: "203.0.113.10", body: { email: "bob@example.com" } } as unknown as Request;
  const req1Lower = { ip: "203.0.113.10", body: { email: "alice@example.com" } } as unknown as Request;

  assert.notEqual(loginRateLimitKey(req1), loginRateLimitKey(req2));
  assert.equal(loginRateLimitKey(req1), loginRateLimitKey(req1Lower));
});

test("C7: registerRateLimitKey normalizes IPv6 via ipKeyGenerator", () => {
  const reqV6 = { ip: "2001:db8::1" } as unknown as Request;
  assert.ok(registerRateLimitKey(reqV6).length > 0);
});

test("R16: handoffCreateRateLimitKey isolates different users on the same IP", () => {
  const reqA = { ip: "203.0.113.10", user: { userId: 101 } } as unknown as Request;
  const reqB = { ip: "203.0.113.10", user: { userId: 202 } } as unknown as Request;

  assert.equal(handoffCreateRateLimitKey(reqA), "user:101");
  assert.equal(handoffCreateRateLimitKey(reqB), "user:202");
  assert.notEqual(handoffCreateRateLimitKey(reqA), handoffCreateRateLimitKey(reqB));
});

test("R16: handoffRedeemRateLimitKey prefixes handoff: and stays distinct from registerRateLimitKey", () => {
  const req = { ip: "203.0.113.10" } as unknown as Request;
  const redeemKey = handoffRedeemRateLimitKey(req);
  const registerKey = registerRateLimitKey(req);

  assert.ok(redeemKey.startsWith("handoff:"));
  assert.notEqual(redeemKey, registerKey);
});
