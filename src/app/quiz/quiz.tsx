"use client";

import Link from "next/link";
import { useState } from "react";
import { scoreQuiz, type QuizAnswer } from "@/lib/scoring";
import type { QuizQuestion } from "@/lib/quiz-config";

export default function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [complete, setComplete] = useState(false);
  const question = questions[step];
  const selected = answers.find((answer) => answer.questionId === question.id)?.optionId;
  const choose = (optionId: string) => setAnswers((current) => [...current.filter((a) => a.questionId !== question.id), { questionId: question.id, optionId }]);
  const applyUrl = complete ? `/apply?answers=${encodeURIComponent(JSON.stringify(answers))}&track=${scoreQuiz(answers).recommended}` : "#";

  return <section className="quiz-wrap" aria-live="polite">
    {!complete ? <>
      <div className="quiz-topline"><span>YOUR TRACK FINDER</span><span>0{step + 1} / 0{questions.length}</span></div>
      <div className="progress" role="progressbar" aria-label="Quiz progress" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={questions.length}><span style={{ width: `${((step + 1) / questions.length) * 100}%` }} /></div>
      <p className="eyebrow">QUESTION 0{step + 1}</p><h1>{question.prompt}</h1>
      <div className="quiz-options" role="radiogroup" aria-label={question.prompt}>{question.options.map((option) => <label className="quiz-option" key={option.id}><input type="radio" name={question.id} value={option.id} checked={selected === option.id} onChange={() => choose(option.id)} /><span>{option.label}</span></label>)}</div>
      <div className="quiz-controls">{step > 0 ? <button type="button" className="text-button" onClick={() => setStep(step - 1)}>← Back</button> : <Link className="text-button" href="/">Exit quiz</Link>}{step < questions.length - 1 ? <button type="button" className="button button-dark" disabled={!selected} onClick={() => setStep(step + 1)}>Next <span aria-hidden="true">→</span></button> : <button type="button" className="button button-dark" disabled={!selected} onClick={() => setComplete(true)}>See my result <span aria-hidden="true">→</span></button>}</div>
    </> : <Result answers={answers} applyUrl={applyUrl} onRestart={() => { setStep(0); setAnswers([]); setComplete(false); }} />}
  </section>;
}

function Result({ answers, applyUrl, onRestart }: { answers: QuizAnswer[]; applyUrl: string; onRestart: () => void }) {
  const result = scoreQuiz(answers);
  const names = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };
  return <div className="quiz-result"><p className="eyebrow">YOUR STARTING POINT</p><p className="result-meta">{result.matchPercent}% MATCH · ALSO EXPLORE {names[result.backup].toUpperCase()}</p><h1>{names[result.recommended]}</h1><p>{result.reason}</p><div className="result-actions"><Link className="button button-dark" href={applyUrl}>Apply for this track <span aria-hidden="true">↗</span></Link><button className="button button-outline" type="button" onClick={onRestart}>Retake quiz</button></div></div>;
}
