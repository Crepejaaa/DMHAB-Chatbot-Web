import test from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVE_ACTIVITIES,
  ACTIVITIES,
  EXPERT_ADVICE,
  getActivityByKey,
} from "./activities";

test("D1: all activity keys in ACTIVITIES are unique", () => {
  const keys = ACTIVITIES.map((a) => a.key);
  assert.equal(new Set(keys).size, keys.length);
});

test("D2: every non-legacy activity has non-empty source.th and source.url (except EXPERT_ADVICE)", () => {
  for (const act of ACTIVE_ACTIVITIES) {
    assert.ok(act.source.th.trim().length > 0, `Missing source.th for ${act.key}`);
    if (act.source !== EXPERT_ADVICE) {
      assert.ok(
        act.source.url.trim().length > 0,
        `Missing source.url for non-expert activity ${act.key}`
      );
    }
  }
});

test("D3: original 3 keys are active and have YouTube watch media links", () => {
  for (const key of [
    "deep_breathing",
    "progressive_muscle_relaxation",
    "short_meditation",
  ]) {
    const act = getActivityByKey(key);
    assert.ok(act, `Missing ${key}`);
    assert.notEqual(act.legacyOnly, true, `${key} must not be legacyOnly`);
    assert.ok(
      Array.isArray(act.media) &&
        act.media.length >= 1 &&
        act.media.every((m) => m.url.startsWith("https://www.youtube.com/watch?v=")),
      `${key} must have at least 1 youtube.com/watch?v= link`
    );
  }
});

test("D4: dmh_breathing, dmh_muscle_relax, dmh_meditation are legacyOnly and still found by getActivityByKey", () => {
  const activeKeys = new Set(ACTIVE_ACTIVITIES.map((a) => a.key));
  for (const key of ["dmh_breathing", "dmh_muscle_relax", "dmh_meditation"]) {
    const act = getActivityByKey(key);
    assert.ok(act, `getActivityByKey must still find ${key}`);
    assert.equal(act.legacyOnly, true, `${key} must be legacyOnly`);
    assert.equal(activeKeys.has(key), false, `${key} must not be in ACTIVE_ACTIVITIES`);
  }
});

test("D5: ACTIVE_ACTIVITIES has no duplicate media.url across entries", () => {
  const seenUrls = new Set<string>();
  for (const act of ACTIVE_ACTIVITIES) {
    for (const m of act.media || []) {
      assert.equal(
        seenUrls.has(m.url),
        false,
        `Duplicate media.url ${m.url} found on ${act.key}`
      );
      seenUrls.add(m.url);
    }
  }
});

test("D6: wind_down_before_sleep is in STRESS_RELIEF group", () => {
  const act = getActivityByKey("wind_down_before_sleep");
  assert.ok(act);
  assert.equal(act.group, "STRESS_RELIEF");
});

test("D7: ACTIVE_ACTIVITIES group counts are PHYSICAL=4, STRESS_RELIEF=15, HANDS_ON=8 (total 27)", () => {
  const counts = { PHYSICAL: 0, STRESS_RELIEF: 0, HANDS_ON: 0 };
  for (const act of ACTIVE_ACTIVITIES) {
    counts[act.group] += 1;
  }
  assert.equal(counts.PHYSICAL, 4);
  assert.equal(counts.STRESS_RELIEF, 15);
  assert.equal(counts.HANDS_ON, 8);
  assert.equal(ACTIVE_ACTIVITIES.length, 27);
});

test("R2: progressive_muscle_relaxation has Arthritis Foundation additionalSources and all additionalSources have non-empty th & url", () => {
  const pmr = getActivityByKey("progressive_muscle_relaxation");
  assert.ok(pmr);
  assert.ok(Array.isArray(pmr.additionalSources));
  assert.equal(pmr.additionalSources.length, 1);
  assert.equal(
    pmr.additionalSources[0].url,
    "https://www.arthritis.org/health-wellness/treatment/complementary-therapies/natural-therapies/progressive-muscle-relaxation"
  );

  for (const act of ACTIVITIES) {
    if (!act.additionalSources) continue;
    for (const extra of act.additionalSources) {
      assert.ok(extra.th.trim().length > 0, `Missing additionalSources.th on ${act.key}`);
      assert.ok(extra.url.trim().length > 0, `Missing additionalSources.url on ${act.key}`);
    }
  }
});
