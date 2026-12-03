import test from "node:test";
import assert from "node:assert/strict";
import { countryOptions } from "../src/wizard/countries.ts";
import {
  buildPayload,
  EMPTY_CONTACT,
  needsStage,
  questionCount,
  resume,
  stepAfterNeed,
  stepBefore,
  validateContact,
  type ContactValues,
} from "../src/wizard/flow.ts";

const filled: ContactValues = {
  ...EMPTY_CONTACT,
  forWhom: "me",
  name: " Anna ",
  channel: "email",
  handle: "anna@example.com",
  country: "SE",
  language: "en",
  consent: true,
};

test("health check-ups skip the journey-stage question", () => {
  assert.equal(needsStage("health-check-ups"), false);
  assert.equal(stepAfterNeed("health-check-ups"), "result");
  assert.equal(stepAfterNeed("cancer-care"), "stage");
  assert.equal(questionCount("health-check-ups"), 1);
  assert.equal(questionCount("surgery"), 2);
});

test("back navigation mirrors the forward path", () => {
  assert.equal(stepBefore("stage", "surgery"), "need");
  assert.equal(stepBefore("result", "surgery"), "stage");
  assert.equal(stepBefore("result", "health-check-ups"), "need");
  assert.equal(stepBefore("contact", "surgery"), "result");
  assert.equal(stepBefore("need", undefined), undefined);
});

test("resume starts at the first question with nothing to go on", () => {
  assert.deepEqual(resume("", null), { step: "need" });
  assert.deepEqual(resume("?need=bogus", "not json"), { step: "need" });
});

test("a ?need= query opens the stage question, or the result when there is no stage question", () => {
  assert.deepEqual(resume("?need=cancer-care", null), { need: "cancer-care", step: "stage" });
  assert.deepEqual(resume("?need=health-check-ups", null), { need: "health-check-ups", step: "result" });
});

test("stored answers restore the result, unless the query asks for a different need", () => {
  const stored = JSON.stringify({ need: "surgery", stage: "treatment" });
  assert.deepEqual(resume("", stored), { need: "surgery", stage: "treatment", step: "result" });
  assert.deepEqual(resume("?need=surgery", stored), { need: "surgery", stage: "treatment", step: "result" });
  assert.deepEqual(resume("?need=cancer-care", stored), { need: "cancer-care", step: "stage" });
});

test("stored values that are not known ids are ignored", () => {
  assert.deepEqual(resume("", JSON.stringify({ need: "surgery", stage: "nope" })), { need: "surgery", step: "stage" });
});

test("contact validation lists the missing required fields", () => {
  assert.deepEqual(validateContact(filled), []);
  assert.deepEqual(validateContact(EMPTY_CONTACT).sort(), [
    "channel",
    "consent",
    "country",
    "forWhom",
    "handle",
    "language",
    "name",
  ]);
  assert.deepEqual(validateContact({ ...filled, name: "   " }), ["name"]);
  assert.deepEqual(validateContact({ ...filled, handle: "not-an-email" }), ["handle"]);
  assert.deepEqual(validateContact({ ...filled, channel: "whatsapp", handle: "+46700000000" }), []);
});

test("the payload is trimmed and keeps optional answers as null", () => {
  const payload = buildPayload("en", { need: "surgery", stage: "treatment" }, filled);
  assert.equal(payload.name, "Anna");
  assert.equal(payload.stage, "treatment");
  assert.equal(payload.hasRecords, null);
  assert.equal(payload.consent, true);
  assert.equal(buildPayload("en", { need: "health-check-ups" }, filled).stage, null);
});

test("country names are localized and sorted", () => {
  const en = countryOptions("en");
  const zh = countryOptions("zh-Hans");
  assert.equal(en.find((c) => c.code === "SE")?.name, "Sweden");
  assert.equal(zh.find((c) => c.code === "SE")?.name, "瑞典");
  assert.ok(en.length > 190);
  assert.deepEqual(en.map((c) => c.name), [...en.map((c) => c.name)].sort(new Intl.Collator("en").compare));
  assert.equal(new Set(en.map((c) => c.code)).size, en.length);
});
