import Link from "next/link";
import { redirect } from "next/navigation";
import { tracks } from "@/lib/quiz-config";
import { scoreQuiz, type QuizAnswer } from "@/lib/scoring";
import ApplicationForm from "./form";

const trackNames = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ answers?: string; track?: string }> }) {
  const params = await searchParams;
  let answers: QuizAnswer[];
  try {
    const parsed: unknown = JSON.parse(params.answers ?? "");
    const calculated = scoreQuiz(parsed as QuizAnswer[]);
    if (!Array.isArray(parsed) || params.track !== calculated.recommended) throw new Error("Invalid result");
    answers = parsed as QuizAnswer[];
  } catch { redirect("/quiz"); }
  const recommended = scoreQuiz(answers).recommended;
  const track = tracks.includes(params.track as (typeof tracks)[number]) ? params.track as (typeof tracks)[number] : recommended;
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><div className="top-links"><Link href="/status">Check status</Link><span className="top-note">INTERNSHIP APPLICATION</span></div></header><section className="quiz-wrap"><p className="eyebrow">YOU’RE IN THE RIGHT PLACE</p><h1>Apply for {trackNames[track]}.</h1><p className="form-note">Tell us a little about yourself. Fields marked required help us understand your goals and availability.</p><ApplicationForm answers={answers} recommendedTrack={recommended} initialTrack={track} /></section></main>;
}
