import test from "node:test";
import assert from "node:assert/strict";
import {
  clearHandoffStoreForTest,
  createHandoffCode,
  HANDOFF_TTL_SEC,
  redeemHandoffCode,
} from "./loginHandoffService";

test("R15a: createHandoffCode generates >= 40 char code and redeemHandoffCode succeeds once", () => {
  clearHandoffStoreForTest();
  const baseNow = 1_700_000_000_000;
  const code = createHandoffCode(57, baseNow);

  assert.equal(typeof code, "string");
  assert.ok(code.length >= 40, `Expected code length >= 40, got ${code.length}`);

  const userId = redeemHandoffCode(code, baseNow + 5_000);
  assert.equal(userId, 57);

  // Second redeem must fail (one-time use)
  const secondTry = redeemHandoffCode(code, baseNow + 6_000);
  assert.equal(secondTry, null);
});

test("R15a: redeemHandoffCode returns null after 120 seconds and deletes expired code", () => {
  clearHandoffStoreForTest();
  const baseNow = 1_700_000_000_000;
  const code = createHandoffCode(42, baseNow);

  const expired = redeemHandoffCode(code, baseNow + HANDOFF_TTL_SEC * 1000 + 1);
  assert.equal(expired, null);

  // Even if checked with an earlier timestamp afterwards, code is already deleted
  assert.equal(redeemHandoffCode(code, baseNow + 1_000), null);
});

test("R15a: redeemHandoffCode returns null for unknown or empty codes", () => {
  clearHandoffStoreForTest();
  assert.equal(redeemHandoffCode("not-a-real-code"), null);
  assert.equal(redeemHandoffCode(""), null);
});

test("R15a: handoff store enforces 1000-entry cap by evicting oldest entry", () => {
  clearHandoffStoreForTest();
  const baseNow = 1_700_000_000_000;
  const firstCode = createHandoffCode(1, baseNow);
  let lastCode = firstCode;
  for (let i = 2; i <= 1001; i++) {
    lastCode = createHandoffCode(i, baseNow + i);
  }

  assert.equal(redeemHandoffCode(firstCode, baseNow + 2_000), null);
  assert.equal(redeemHandoffCode(lastCode, baseNow + 2_000), 1001);
});
