"use client";

import { useEffect, useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Track } from "@/lib/quiz-config";
import type { QuizAnswer } from "@/lib/scoring";

const names: Record<Track, string> = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };
const messages: Record<string, string> = {
  name: "Error: Enter your name (at least 2 characters).", email: "Error: Enter a valid email address.",
  phone: "Error: Enter a phone number with at most 40 characters.", college: "Error: Enter your college or university (at least 2 characters).",
  gradYear: "Error: Enter a graduation year from 2000 to 2100.", hoursPerWeek: "Error: Enter 1 to 80 available hours per week.",
  githubUrl: "Error: Enter a valid portfolio URL.", chosenTrack: "Error: Choose an internship track.", motivation: "Error: Keep your response to 2,000 characters or fewer.",
};
const fieldIds = Object.keys(messages);

export default function ApplicationForm({ answers, recommendedTrack, initialTrack }: { answers: QuizAnswer[]; recommendedTrack: Track; initialTrack: Track }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const first = fieldIds.find((key) => errors[key]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [errors]);

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const next: Record<string, string> = {};
    if (value("name").length < 2 || value("name").length > 100) next.name = messages.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")) || value("email").length > 254) next.email = messages.email;
    if (value("phone").length > 40) next.phone = messages.phone;
    if (value("college").length < 2 || value("college").length > 160) next.college = messages.college;
    const year = Number(value("gradYear"));
    if (!Number.isInteger(year) || year < 2000 || year > 2100) next.gradYear = messages.gradYear;
    const hours = Number(value("hoursPerWeek"));
    if (!Number.isInteger(hours) || hours < 1 || hours > 80) next.hoursPerWeek = messages.hoursPerWeek;
    if (value("githubUrl")) { try { const url = new URL(value("githubUrl")); if (!url.protocol.startsWith("http") || value("githubUrl").length > 300) next.githubUrl = messages.githubUrl; } catch { next.githubUrl = messages.githubUrl; } }
    if (!(value("chosenTrack") in names)) next.chosenTrack = messages.chosenTrack;
    if (value("motivation").length > 2000) next.motivation = messages.motivation;
    return next;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErrors({}); setSummary([]);
    const formElement = event.currentTarget;
    const clientErrors = validate(formElement);
    if (Object.keys(clientErrors).length) { setErrors(clientErrors); setSummary(Object.values(clientErrors)); return; }
    setBusy(true);
    const payload = Object.fromEntries(new FormData(formElement).entries());
    try {
      const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, answers }) });
      const data = await response.json();
      if (!response.ok) {
        const apiErrors = data.errors && typeof data.errors === "object" ? data.errors as Record<string, string> : {};
        const known = Object.fromEntries(Object.entries(apiErrors).filter(([key]) => fieldIds.includes(key)));
        if (response.status === 409) known.email = data.error ?? "An application with this email already exists.";
        if (Object.keys(known).length) { setErrors(known); setSummary(Object.values(known)); }
        else if (response.status === 429) setSummary(["You’ve sent several applications recently. Please wait a few minutes and try again."]);
        else setSummary([data.error ?? "Please check your details and try again."]);
        setBusy(false); return;
      }
      router.push(`/apply/success?ref=${encodeURIComponent(data.referenceCode)}`);
    } catch { setSummary(["We could not send your application. Check your connection and try again."]); setBusy(false); }
  }
  const errorProps = (key: string) => ({ "aria-invalid": errors[key] ? true : undefined, "aria-describedby": errors[key] ? `${key}-error` : undefined });
  const errorText = (key: string) => errors[key] ? <span className="field-error" id={`${key}-error`}>{errors[key]}</span> : null;
  return <form noValidate onSubmit={submit} ref={formRef}>
    {summary.length > 0 && <div className="error-summary" role="alert"><p>Please correct the following:</p><ul>{summary.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul></div>}
    <div className="form-grid">
      <label className="field">Full name *<input name="name" autoComplete="name" minLength={2} maxLength={100} required {...errorProps("name")} />{errorText("name")}</label>
      <label className="field">Email address *<input name="email" type="email" autoComplete="email" maxLength={254} required {...errorProps("email")} />{errorText("email")}</label>
      <label className="field">Phone <span className="form-note">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} {...errorProps("phone")} />{errorText("phone")}</label>
      <label className="field">College or university *<input name="college" autoComplete="organization" minLength={2} maxLength={160} required {...errorProps("college")} />{errorText("college")}</label>
      <label className="field">Graduation year *<input name="gradYear" type="number" min={2000} max={2100} required {...errorProps("gradYear")} />{errorText("gradYear")}</label>
      <label className="field">Hours available each week *<input name="hoursPerWeek" type="number" min={1} max={80} required {...errorProps("hoursPerWeek")} />{errorText("hoursPerWeek")}</label>
      <label className="field span-two">GitHub or portfolio URL <span className="form-note">(optional)</span><input name="githubUrl" type="url" maxLength={300} placeholder="https://" {...errorProps("githubUrl")} />{errorText("githubUrl")}</label>
      <label className="field span-two">Which track would you like to apply for? *<select name="chosenTrack" defaultValue={initialTrack} {...errorProps("chosenTrack")}>{Object.entries(names).map(([value, label]) => <option value={value} key={value}>{label}{value === recommendedTrack ? " — recommended for you" : ""}</option>)}</select>{errorText("chosenTrack")}<span className="form-note">Your quiz recommendation is {names[recommendedTrack]}; you can choose another track.</span></label>
      <label className="field span-two">What would you like to learn or build? <span className="form-note">(optional)</span><textarea name="motivation" maxLength={2000} rows={4} {...errorProps("motivation")} />{errorText("motivation")}</label>
      <div className="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    </div>
    <button className="button button-dark" disabled={busy}>{busy ? "Sending…" : "Submit application"} <span aria-hidden="true">→</span></button>
    <p className="form-note">Your application details are used to review your BitElevate internship application.</p>
  </form>;
}
