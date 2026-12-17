"use client";

import Link from "next/link";
import { useState } from "react";
import { scoreQuiz, type QuizAnswer } from "@/lib/scoring";
import type { QuizQuestion } from "@/lib/quiz-config";

export default function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const question = questions[step];
  const selected = answers.find((answer) => answer.questionId === question.id)?.optionId;
  const choose = (optionId: string) => { setError(""); setAnswers((current) => [...current.filter((a) => a.questionId !== question.id), { questionId: question.id, optionId }]); };
  const advance = (last: boolean) => {
    if (!selected) { setError("Error: Choose an answer to continue."); document.getElementById(`${question.id}-${question.options[0].id}`)?.focus(); return; }
    setError(""); if (last) setComplete(true); else setStep(step + 1);
  };
  const applyUrl = complete ? `/apply?answers=${encodeURIComponent(JSON.stringify(answers))}&track=${scoreQuiz(answers).recommended}` : "#";

  return <section className="quiz-wrap" aria-live="polite">
    {!complete ? <>
      <div className="quiz-topline"><span>YOUR TRACK FINDER</span><span>0{step + 1} / 0{questions.length}</span></div>
      <div className="progress" role="progressbar" aria-label="Quiz progress" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={questions.length}><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
      <p className="eyebrow">QUESTION 0{step + 1}</p><h1>{question.prompt}</h1>
      <div className="quiz-options" role="radiogroup" aria-label={question.prompt} aria-invalid={error ? true : undefined} aria-describedby={error ? "quiz-answer-error" : undefined}>{question.options.map((option) => <label className="quiz-option" key={option.id}><input id={`${question.id}-${option.id}`} type="radio" name={question.id} value={option.id} checked={selected === option.id} aria-describedby={error ? "quiz-answer-error" : undefined} onChange={() => choose(option.id)} /><span>{option.label}</span></label>)}</div>
      {error && <p id="quiz-answer-error" role="alert" className="field-error">{error}</p>}
      <div className="quiz-controls">{step > 0 ? <button type="button" className="text-button" onClick={() => { setError(""); setStep(step - 1); }}>← Back</button> : <Link className="text-button" href="/">Exit quiz</Link>}<button type="button" className="button button-dark" onClick={() => advance(step === questions.length - 1)}>{step < questions.length - 1 ? "Next" : "See my result"} <span aria-hidden="true">→</span></button></div>
    </> : <Result answers={answers} applyUrl={applyUrl} onRestart={() => { setStep(0); setAnswers([]); setComplete(false); }} />}
  </section>;
}

function Result({ answers, applyUrl, onRestart }: { answers: QuizAnswer[]; applyUrl: string; onRestart: () => void }) {
  const result = scoreQuiz(answers);
  const names = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };
  return <div className="quiz-result"><p className="eyebrow">YOUR STARTING POINT</p><p className="result-meta">{result.matchPercent}% MATCH · ALSO EXPLORE {names[result.backup].toUpperCase()}</p><h1>{names[result.recommended]}</h1><p>{result.reason}</p><div className="result-actions"><Link className="button button-dark" href={applyUrl}>Apply for this track <span aria-hidden="true">↗</span></Link><button className="button button-outline" type="button" onClick={onRestart}>Retake quiz</button></div></div>;
}
