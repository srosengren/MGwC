export const NEED_IDS = [
  "diagnostics",
  "health-check-ups",
  "surgery",
  "cancer-care",
  "specialist-clinics",
  "traditional-chinese-medicine",
  "clinical-trials",
  "not-sure",
] as const;
export const STAGE_IDS = [
  "exploring",
  "symptoms",
  "second-opinion",
  "treatment",
  "reviewed",
  "urgent",
] as const;
export const FOR_WHOM_IDS = ["me", "family"] as const;
export const CHANNEL_IDS = ["whatsapp", "wechat", "email"] as const;
export const LANGUAGE_IDS = ["en", "zh", "other"] as const;
export const RECORDS_IDS = ["yes", "no", "unsure"] as const;

export type NeedId = (typeof NEED_IDS)[number];
export type StageId = (typeof STAGE_IDS)[number];
export type ForWhomId = (typeof FOR_WHOM_IDS)[number];
export type ChannelId = (typeof CHANNEL_IDS)[number];
export type LanguageId = (typeof LANGUAGE_IDS)[number];
export type RecordsId = (typeof RECORDS_IDS)[number];

export type Step = "need" | "stage" | "result" | "contact" | "done";

const STAGELESS_NEEDS: readonly NeedId[] = ["health-check-ups"];

export const STORAGE_KEY = "mgwc.wizard";

export const isNeed = (value: unknown): value is NeedId => NEED_IDS.includes(value as NeedId);
export const isStage = (value: unknown): value is StageId => STAGE_IDS.includes(value as StageId);

export function needsStage(need: NeedId): boolean {
  return !STAGELESS_NEEDS.includes(need);
}

export function stepAfterNeed(need: NeedId): Step {
  return needsStage(need) ? "stage" : "result";
}

export function stepBefore(step: Step, need: NeedId | undefined): Step | undefined {
  switch (step) {
    case "stage":
      return "need";
    case "result":
      return need && needsStage(need) ? "stage" : "need";
    case "contact":
      return "result";
    default:
      return undefined;
  }
}

export function questionCount(need: NeedId | undefined): number {
  return need && !needsStage(need) ? 1 : 2;
}

export interface Selection {
  need?: NeedId;
  stage?: StageId;
}

export interface Resume extends Selection {
  step: Step;
}

function parseStored(raw: string | null): Selection {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    return {
      need: isNeed(value.need) ? value.need : undefined,
      stage: isStage(value.stage) ? value.stage : undefined,
    };
  } catch {
    return {};
  }
}

// A `?need=` query beats stored state; stored state restores the visitor after a detour to another page.
export function resume(search: string, stored: string | null): Resume {
  const fromQuery = new URLSearchParams(search).get("need");
  const saved = parseStored(stored);
  const need = isNeed(fromQuery) ? fromQuery : saved.need;
  if (!need) return { step: "need" };
  const stage = need === saved.need && needsStage(need) ? saved.stage : undefined;
  if (!needsStage(need)) return { need, step: "result" };
  return stage ? { need, stage, step: "result" } : { need, step: "stage" };
}

export interface ContactValues {
  forWhom: ForWhomId | "";
  name: string;
  channel: ChannelId | "";
  handle: string;
  country: string;
  livesInChina: boolean;
  language: LanguageId | "";
  hasRecords: RecordsId | "";
  notes: string;
  consent: boolean;
}

export const EMPTY_CONTACT: ContactValues = {
  forWhom: "",
  name: "",
  channel: "",
  handle: "",
  country: "",
  livesInChina: false,
  language: "",
  hasRecords: "",
  notes: "",
  consent: false,
};

export type ContactField = keyof ContactValues;

const REQUIRED_FIELDS: ContactField[] = ["forWhom", "name", "channel", "handle", "country", "language", "consent"];

export function validateContact(values: ContactValues): ContactField[] {
  const missing = REQUIRED_FIELDS.filter((field) => {
    const value = values[field];
    return typeof value === "string" ? value.trim() === "" : !value;
  });
  if (values.channel === "email" && values.handle.trim() !== "" && !values.handle.includes("@")) {
    missing.push("handle");
  }
  return missing;
}

export interface Payload extends Omit<ContactValues, "forWhom" | "channel" | "language" | "hasRecords" | "consent"> {
  locale: string;
  need: NeedId;
  stage: StageId | null;
  forWhom: ForWhomId;
  channel: ChannelId;
  language: LanguageId;
  hasRecords: RecordsId | null;
  consent: true;
}

export function buildPayload(locale: string, selection: Required<Pick<Selection, "need">> & Selection, values: ContactValues): Payload {
  return {
    locale,
    need: selection.need,
    stage: selection.stage ?? null,
    forWhom: values.forWhom as ForWhomId,
    name: values.name.trim(),
    channel: values.channel as ChannelId,
    handle: values.handle.trim(),
    country: values.country,
    livesInChina: values.livesInChina,
    language: values.language as LanguageId,
    hasRecords: values.hasRecords || null,
    notes: values.notes.trim(),
    consent: true,
  };
}
