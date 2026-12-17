"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type LookupResult = { firstName: string; chosenTrack: string; recommendedTrack: string; appliedAt: string; status: string };
const messages = { email: "Error: Enter a valid email address.", referenceCode: "Error: Enter the 8-character reference code." };
type Field = keyof typeof messages;

export default function StatusLookupForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [summary, setSummary] = useState("");
  const [result, setResult] = useState<LookupResult | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const first = (Object.keys(messages) as Field[]).find((field) => errors[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [errors]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setErrors({}); setSummary(""); setResult(null);
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const referenceCode = String(data.get("referenceCode") ?? "").trim().toUpperCase();
    const next: Partial<Record<Field, string>> = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) next.email = messages.email;
    if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(referenceCode)) next.referenceCode = messages.referenceCode;
    if (Object.keys(next).length) { setErrors(next); setSummary(Object.values(next).join(" ")); return; }

    setBusy(true);
    try {
      const response = await fetch("/api/applications/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, referenceCode }) });
      const body = await response.json();
      if (!response.ok) {
        if (response.status === 400 && body.errors) {
          const apiErrors = body.errors as Partial<Record<Field, string>>;
          setErrors(apiErrors); setSummary(Object.values(apiErrors).join(" ") || "Check your details and try again.");
        } else if (response.status === 429) setSummary("Too many status checks. Please wait a minute and try again.");
        else setSummary(body.error === "No application found for those details" ? "No application found for those details" : "We could not check your application right now. Please try again.");
        setBusy(false); return;
      }
      setResult(body as LookupResult); setBusy(false);
    } catch { setSummary("We could not check your application right now. Check your connection and try again."); setBusy(false); }
  }

  const describedBy = (field: Field) => errors[field] ? `${field}-error` : undefined;
  return <>
    <form noValidate onSubmit={submit} ref={formRef}>
      {summary && <div className="error-summary" role="alert"><p>Please check the following:</p><ul><li>{summary}</li></ul></div>}
      <div className="form-grid status-form-grid">
        <label className="field span-two" htmlFor="lookup-email">Email address<input id="lookup-email" name="email" type="email" autoComplete="email" maxLength={254} required aria-invalid={errors.email ? true : undefined} aria-describedby={describedBy("email")} />{errors.email && <span className="field-error" id="email-error">{errors.email}</span>}</label>
        <label className="field span-two" htmlFor="lookup-reference">Application reference code<input id="lookup-reference" name="referenceCode" autoComplete="off" minLength={8} maxLength={8} required aria-invalid={errors.referenceCode ? true : undefined} aria-describedby={describedBy("referenceCode")} /><span className="form-note">Use the 8-character code shown after you applied.</span>{errors.referenceCode && <span className="field-error" id="referenceCode-error">{errors.referenceCode}</span>}</label>
      </div>
      <button className="button button-dark" disabled={busy}>{busy ? "Checking…" : "Check status"} <span aria-hidden="true">→</span></button>
    </form>
    {result && <section className="status-result" aria-live="polite" aria-labelledby="status-result-title"><p className="eyebrow">APPLICATION STATUS</p><h2 id="status-result-title">Hello, {result.firstName}.</h2><p className="status-pill">{result.status}</p><dl><div><dt>Applied</dt><dd><time dateTime={result.appliedAt}>{new Date(result.appliedAt).toLocaleDateString()}</time></dd></div><div><dt>Chosen track</dt><dd>{result.chosenTrack}</dd></div><div><dt>Recommended track</dt><dd>{result.recommendedTrack}</dd></div></dl></section>}
  </>;
}
