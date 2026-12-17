import Link from "next/link";
import { quizQuestions } from "@/lib/quiz-config";
import Quiz from "./quiz";

export default function QuizPage() {
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><div className="top-links"><Link href="/status">Check status</Link><span className="top-note">TRACK FINDER</span></div></header><Quiz questions={quizQuestions} /></main>;
}
