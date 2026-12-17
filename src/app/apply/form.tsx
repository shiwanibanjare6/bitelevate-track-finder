"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Track } from "@/lib/quiz-config";
import type { QuizAnswer } from "@/lib/scoring";

const names: Record<Track, string> = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };

export default function ApplicationForm({ answers, recommendedTrack, initialTrack }: { answers: QuizAnswer[]; recommendedTrack: Track; initialTrack: Track }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, answers }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Please check your details and try again."); setBusy(false); return; }
      router.push("/apply/success");
    } catch { setError("We could not send your application. Check your connection and try again."); setBusy(false); }
  }
  return <form onSubmit={submit}>
    <div className="form-grid">
      <label className="field">Full name *<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label>
      <label className="field">Email address *<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      <label className="field">Phone <span className="form-note">(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label className="field">College or university *<input name="college" autoComplete="organization" minLength={2} maxLength={160} required /></label>
      <label className="field">Graduation year *<input name="gradYear" type="number" min={2000} max={2100} required /></label>
      <label className="field">Hours available each week *<input name="hoursPerWeek" type="number" min={1} max={80} required /></label>
      <label className="field span-two">GitHub or portfolio URL <span className="form-note">(optional)</span><input name="githubUrl" type="url" maxLength={300} placeholder="https://" /></label>
      <label className="field span-two">Which track would you like to apply for? *<select name="chosenTrack" defaultValue={initialTrack}>{Object.entries(names).map(([value, label]) => <option value={value} key={value}>{label}{value === recommendedTrack ? " — recommended for you" : ""}</option>)}</select><span className="form-note">Your quiz recommendation is {names[recommendedTrack]}; you can choose another track.</span></label>
      <label className="field span-two">What would you like to learn or build? <span className="form-note">(optional)</span><textarea name="motivation" maxLength={2000} rows={4} /></label>
      <div className="honeypot" aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    </div>
    {error && <p role="alert" className="form-error">{error}</p>}
    <button className="button button-dark" disabled={busy}>{busy ? "Sending…" : "Submit application"} <span aria-hidden="true">→</span></button>
    <p className="form-note">Your application details are used to review your BitElevate internship application.</p>
  </form>;
}
