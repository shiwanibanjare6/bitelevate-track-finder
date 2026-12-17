import Link from "next/link";
import { quizQuestions } from "@/lib/quiz-config";
import Quiz from "./quiz";

export default function QuizPage() {
  return <main className="site-shell"><header className="topbar"><Link className="wordmark" href="/">bitele<span>vate</span></Link><span className="top-note">TRACK FINDER</span></header><Quiz questions={quizQuestions} /></main>;
}
