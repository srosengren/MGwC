import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { HomeData } from "../content-schema.ts";
import { countryOptions } from "./countries.ts";
import {
  buildPayload,
  EMPTY_CONTACT,
  questionCount,
  resume,
  stepAfterNeed,
  stepBefore,
  STORAGE_KEY,
  validateContact,
  type ContactField,
  type ContactValues,
  type NeedId,
  type StageId,
  type Step,
} from "./flow.ts";
import "./wizard.css";

type Copy = HomeData["hero"]["wizard"];

export interface NeedOption {
  id: NeedId;
  label: string;
  hint: string;
  href: string;
  summary: string;
}

interface Props {
  locale: string;
  copy: Copy;
  needs: NeedOption[];
  links: { stories: string; faq: string };
}

export default function Wizard({ locale, copy, needs, links }: Props) {
  const [step, setStep] = useState<Step>("need");
  const [need, setNeed] = useState<NeedId | undefined>();
  const [stage, setStage] = useState<StageId | undefined>();
  const [contact, setContact] = useState<ContactValues>(EMPTY_CONTACT);
  const [missing, setMissing] = useState<ContactField[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const restored = useRef(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      // storage can be blocked; the wizard then starts fresh on every visit
    }
    const start = resume(location.search, stored);
    setNeed(start.need);
    setStage(start.stage);
    setStep(start.step);
    restored.current = true;
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    try {
      if (need) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ need, stage }));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // see above
    }
  }, [need, stage]);

  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) heading.current?.focus();
    mounted.current = true;
  }, [step]);

  const countries = useMemo(() => (step === "contact" ? countryOptions(locale) : []), [step, locale]);

  const needOption = needs.find((n) => n.id === need);
  const stageOption = copy.stages.find((s) => s.id === stage);
  const urgent = stage === "urgent";

  function chooseNeed(id: NeedId) {
    if (id !== need) setStage(undefined);
    setNeed(id);
    setStep(stepAfterNeed(id));
  }

  function chooseStage(id: StageId) {
    setStage(id);
    setStep("result");
  }

  function back() {
    const previous = stepBefore(step, need);
    if (previous) setStep(previous);
  }

  function restart() {
    setNeed(undefined);
    setStage(undefined);
    setContact(EMPTY_CONTACT);
    setMissing([]);
    setStep("need");
  }

  function set<K extends ContactField>(field: K, value: ContactValues[K]) {
    setContact((current) => ({ ...current, [field]: value }));
    setMissing((current) => current.filter((f) => f !== field));
  }

  function submit(event: Event) {
    event.preventDefault();
    const problems = validateContact(contact);
    setMissing(problems);
    if (problems.length > 0 || !need) return;
    console.log("[wizard mockup] nothing is sent; payload:", buildPayload(locale, { need, stage }, contact));
    setStep("done");
  }

  const invalid = (field: ContactField) => missing.includes(field);
  const total = questionCount(need);

  return (
    <section class="wz" id="wizard" aria-labelledby="wz-title">
      {step === "need" && (
        <>
          <p class="wz-eyebrow">{copy.title}</p>
          <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
            {copy.needQuestion}
          </h2>
          <p class="wz-intro">{copy.intro}</p>
          <ul class="wz-needs">
            {needs.map((option) => (
              <li key={option.id}>
                <a
                  class="wz-card"
                  href={option.href}
                  onClick={(event) => {
                    event.preventDefault();
                    chooseNeed(option.id);
                  }}
                >
                  <span class="wz-card-label">{option.label}</span>
                  <span class="wz-card-hint">{option.hint}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}

      {step === "stage" && (
        <>
          <p class="wz-eyebrow">{copy.progress.replace("{n}", "2").replace("{total}", String(total))}</p>
          <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
            {copy.stageQuestion}
          </h2>
          <ul class="wz-stages">
            {copy.stages.map((option) => (
              <li key={option.id}>
                <button type="button" class="wz-card wz-card--row" onClick={() => chooseStage(option.id)}>
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
          <Nav copy={copy} onBack={back} onRestart={restart} />
        </>
      )}

      {step === "result" && needOption && (
        <>
          {!urgent && <p class="wz-eyebrow">{copy.result.title}</p>}
          {urgent ? (
            <>
              <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
                {copy.urgent.title}
              </h2>
              <p class="wz-text">{copy.urgent.text}</p>
            </>
          ) : (
            <>
              <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
                {needOption.label}
                {stageOption && <span class="wz-stage"> · {stageOption.label}</span>}
              </h2>
              <p class="wz-text">{needOption.summary}</p>
              {stageOption && (
                <>
                  <p class="wz-label">{copy.result.nextLabel}</p>
                  <p class="wz-text">{stageOption.next}</p>
                </>
              )}
              <ul class="wz-links">
                <li>
                  <a href={needOption.href}>
                    {needOption.id === "not-sure" ? copy.result.browseLink : copy.result.treatmentLink}
                  </a>
                </li>
                <li>
                  <a href={links.stories}>{copy.result.storiesLink}</a>
                </li>
                <li>
                  <a href={links.faq}>{copy.result.faqLink}</a>
                </li>
              </ul>
              <button type="button" class="wz-button" onClick={() => setStep("contact")}>
                {copy.result.cta}
              </button>
              <p class="wz-note">{copy.result.ctaNote}</p>
            </>
          )}
          <Nav copy={copy} onBack={back} onRestart={restart} />
        </>
      )}

      {step === "contact" && (
        <>
          <p class="wz-eyebrow">{copy.result.cta}</p>
          <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
            {copy.contact.title}
          </h2>
          <p class="wz-mock">{copy.contact.mockNote}</p>
          <form class="wz-form" onSubmit={submit} noValidate>
            <fieldset class="wz-field" aria-invalid={invalid("forWhom")}>
              <legend class="wz-label">{copy.contact.forWhom.label}</legend>
              {copy.contact.forWhom.options.map((option) => (
                <label class="wz-choice" key={option.id}>
                  <input
                    type="radio"
                    name="forWhom"
                    checked={contact.forWhom === option.id}
                    onChange={() => set("forWhom", option.id)}
                  />
                  {option.label}
                </label>
              ))}
              {invalid("forWhom") && <FieldError text={copy.contact.required} />}
            </fieldset>

            <label class="wz-field">
              <span class="wz-label">{copy.contact.name}</span>
              <input
                type="text"
                autoComplete="name"
                value={contact.name}
                aria-invalid={invalid("name")}
                onInput={(e) => set("name", e.currentTarget.value)}
              />
              {invalid("name") && <FieldError text={copy.contact.required} />}
            </label>

            <fieldset class="wz-field" aria-invalid={invalid("channel")}>
              <legend class="wz-label">{copy.contact.channel.label}</legend>
              {copy.contact.channel.options.map((option) => (
                <label class="wz-choice" key={option.id}>
                  <input
                    type="radio"
                    name="channel"
                    checked={contact.channel === option.id}
                    onChange={() => set("channel", option.id)}
                  />
                  {option.label}
                </label>
              ))}
              {invalid("channel") && <FieldError text={copy.contact.required} />}
            </fieldset>

            <label class="wz-field">
              <span class="wz-label">{copy.contact.handle}</span>
              <input
                type={contact.channel === "email" ? "email" : "text"}
                value={contact.handle}
                aria-invalid={invalid("handle")}
                onInput={(e) => set("handle", e.currentTarget.value)}
              />
              {invalid("handle") && <FieldError text={copy.contact.required} />}
            </label>

            <label class="wz-field">
              <span class="wz-label">{copy.contact.country.label}</span>
              <select
                value={contact.country}
                aria-invalid={invalid("country")}
                onChange={(e) => set("country", e.currentTarget.value)}
              >
                <option value="">{copy.contact.country.placeholder}</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              {invalid("country") && <FieldError text={copy.contact.required} />}
            </label>
            <label class="wz-choice">
              <input
                type="checkbox"
                checked={contact.livesInChina}
                onChange={(e) => set("livesInChina", e.currentTarget.checked)}
              />
              {copy.contact.country.livesInChina}
            </label>

            <label class="wz-field">
              <span class="wz-label">{copy.contact.language.label}</span>
              <select
                value={contact.language}
                aria-invalid={invalid("language")}
                onChange={(e) => set("language", e.currentTarget.value as ContactValues["language"])}
              >
                <option value=""></option>
                {copy.contact.language.options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              {invalid("language") && <FieldError text={copy.contact.required} />}
            </label>

            <fieldset class="wz-field">
              <legend class="wz-label">{copy.contact.records.label}</legend>
              {copy.contact.records.options.map((option) => (
                <label class="wz-choice" key={option.id}>
                  <input
                    type="radio"
                    name="hasRecords"
                    checked={contact.hasRecords === option.id}
                    onChange={() => set("hasRecords", option.id)}
                  />
                  {option.label}
                </label>
              ))}
            </fieldset>

            <label class="wz-field">
              <span class="wz-label">{copy.contact.notes.label}</span>
              <textarea
                rows={3}
                value={contact.notes}
                onInput={(e) => set("notes", e.currentTarget.value)}
              />
              <span class="wz-hint">{copy.contact.notes.hint}</span>
            </label>

            <div class="wz-field">
              <label class="wz-choice">
                <input
                  type="checkbox"
                  checked={contact.consent}
                  aria-invalid={invalid("consent")}
                  onChange={(e) => set("consent", e.currentTarget.checked)}
                />
                {copy.contact.consent}
              </label>
              {invalid("consent") && <FieldError text={copy.contact.required} />}
            </div>

            <button type="submit" class="wz-button">
              {copy.contact.submit}
            </button>
          </form>
          <Nav copy={copy} onBack={back} onRestart={restart} />
        </>
      )}

      {step === "done" && (
        <>
          <h2 id="wz-title" class="wz-title" ref={heading} tabIndex={-1}>
            {copy.done.title}
          </h2>
          <p class="wz-text">
            {copy.done.text.replace(
              "{channel}",
              copy.contact.channel.options.find((o) => o.id === contact.channel)?.label ?? "",
            )}
          </p>
          <p class="wz-mock">{copy.done.mockNote}</p>
          <Nav copy={copy} onRestart={restart} />
        </>
      )}
    </section>
  );
}

function Nav({ copy, onBack, onRestart }: { copy: Copy; onBack?: () => void; onRestart: () => void }) {
  return (
    <div class="wz-nav">
      {onBack && (
        <button type="button" class="wz-linkbutton" onClick={onBack}>
          ← {copy.back}
        </button>
      )}
      <button type="button" class="wz-linkbutton" onClick={onRestart}>
        {copy.restart}
      </button>
    </div>
  );
}

function FieldError({ text }: { text: string }) {
  return (
    <span class="wz-error" role="alert">
      {text}
    </span>
  );
}
