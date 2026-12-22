import test from "node:test";
import assert from "node:assert/strict";
import {
  mentionsProfessional,
  shouldBlockProfessionalInvite,
} from "./professionalInvite";

test("R22: mentionsProfessional detects Thai/English medical terms and ignores หมอน and 1323", () => {
  assert.equal(mentionsProfessional("ลองคุยกับคุณหมอดูไหมคะ"), true);
  assert.equal(mentionsProfessional("จิตแพทย์"), true);
  assert.equal(mentionsProfessional("นักจิตวิทยา"), true);
  assert.equal(mentionsProfessional("Have you thought about talking to a doctor?"), true);
  assert.equal(mentionsProfessional("กอดหมอนไว้ก่อนนอนก็ได้นะคะ"), false);
  assert.equal(mentionsProfessional("โทร 1323 ได้ตลอด 24 ชั่วโมง"), false);
  assert.equal(mentionsProfessional(""), false);
});

test("R22: shouldBlockProfessionalInvite enforces level 3 first-turn and once-per-session rules", () => {
  assert.equal(
    shouldBlockProfessionalInvite({
      level: 2,
      userTurnCount: 1,
      botMessages: [],
      userMessage: "เหนื่อยจัง",
    }),
    false
  );

  assert.equal(
    shouldBlockProfessionalInvite({
      level: 3,
      userTurnCount: 1,
      botMessages: [],
      userMessage: "เหนื่อยจัง",
    }),
    true
  );

  assert.equal(
    shouldBlockProfessionalInvite({
      level: 3,
      userTurnCount: 3,
      botMessages: ["น้องมุกรับฟังอยู่นะคะ", "ช่วงนี้หนักใจเรื่องอะไรอยู่คะ"],
      userMessage: "รู้สึกหมดแรงมากเลย",
    }),
    false
  );

  assert.equal(
    shouldBlockProfessionalInvite({
      level: 3,
      userTurnCount: 3,
      botMessages: ["ถ้าได้คุยกับคุณหมอหรือนักจิตวิทยาอาจช่วยได้นะคะ"],
      userMessage: "รู้สึกหมดแรงมากเลย",
    }),
    true
  );

  assert.equal(
    shouldBlockProfessionalInvite({
      level: 3,
      userTurnCount: 3,
      botMessages: ["ถ้าได้คุยกับคุณหมอหรือนักจิตวิทยาอาจช่วยได้นะคะ"],
      userMessage: "ควรไปหาหมอไหม",
    }),
    false
  );
});
