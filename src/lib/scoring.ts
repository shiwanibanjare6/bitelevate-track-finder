import { quizQuestions, tracks, type Track } from "./quiz-config";

export type QuizAnswer = { questionId: string; optionId: string };
export type QuizResult = { scores: Record<Track, number>; recommended: Track; backup: Track; matchPercent: number; reason: string };
const tiePriority: readonly Track[] = ["FULLSTACK", "PYTHON_AI", "UIUX"];
const labels: Record<Track, string> = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };

export function scoreQuiz(answers: readonly QuizAnswer[]): QuizResult {
  if (!Array.isArray(answers) || answers.length !== quizQuestions.length) throw new Error("Answer all five questions.");
  const scores: Record<Track, number> = { FULLSTACK: 0, UIUX: 0, PYTHON_AI: 0 };
  for (const question of quizQuestions) {
    const answer = answers.find((item) => item.questionId === question.id);
    const option = question.options.find((item) => item.id === answer?.optionId);
    if (!option) throw new Error(`Invalid or missing answer for ${question.id}.`);
    tracks.forEach((track, index) => { scores[track] += option.scores[index]; });
  }
  const sorted = [...tracks].sort((a, b) => scores[b] - scores[a] || tiePriority.indexOf(a) - tiePriority.indexOf(b));
  const recommended = sorted[0];
  const maxPossible = quizQuestions.reduce((sum, question) => sum + Math.max(...question.options.map((option) => option.scores[tracks.indexOf(recommended)])), 0);
  const matchPercent = Math.round((scores[recommended] / maxPossible) * 100);
  return { scores, recommended, backup: sorted[1], matchPercent, reason: `Your answers point most strongly to ${labels[recommended]}, with ${labels[sorted[1]]} as another good fit.` };
}
