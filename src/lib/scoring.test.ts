import { describe, expect, it } from "vitest";
import { quizQuestions } from "./quiz-config";
import { scoreQuiz, type QuizAnswer } from "./scoring";

function fullAnswers(optionIds: readonly string[]): QuizAnswer[] {
  if (optionIds.length !== 5) throw new Error("Provide exactly five option ids.");
  return quizQuestions.map((question, index) => ({
    questionId: question.id,
    optionId: optionIds[index],
  }));
}

describe("scoreQuiz", () => {
  it("recommends Full-Stack Web when answers favour app development", () => {
    const answers = fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]);
    expect(scoreQuiz(answers).recommended).toBe("FULLSTACK");
  });

  it("recommends UI/UX when answers favour design", () => {
    const answers = fullAnswers(["design", "figma", "designtools", "portfolio", "tutorials"]);
    expect(scoreQuiz(answers).recommended).toBe("UIUX");
  });

  it("recommends Python and AI when answers favour data", () => {
    const answers = fullAnswers(["data", "model", "pytools", "aijob", "smallprojects"]);
    expect(scoreQuiz(answers).recommended).toBe("PYTHON_AI");
  });

  it("uses the declared FULLSTACK, PYTHON_AI, UIUX tie priority", () => {
    const fullStackTie = fullAnswers(["apps", "mix", "none", "product", "tutorials"]);
    expect(scoreQuiz(fullStackTie).recommended).toBe("FULLSTACK");

    const pythonTie = fullAnswers(["unsure", "model", "pytools", "aijob", "nothing"]);
    expect(scoreQuiz(pythonTie).recommended).toBe("PYTHON_AI");

    const uiTie = fullAnswers(["design", "figma", "designtools", "portfolio", "nothing"]);
    expect(scoreQuiz(uiTie).recommended).toBe("UIUX");
  });

  it("rejects an invalid option id", () => {
    const answers = fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]);
    answers[2].optionId = "not-an-option";
    expect(() => scoreQuiz(answers)).toThrow();
  });

  it("rejects an unknown question id", () => {
    const answers = fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]);
    answers[2].questionId = "unknown-question";
    expect(() => scoreQuiz(answers)).toThrow();
  });

  it("rejects fewer than five answers", () => {
    const answers = fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]).slice(0, 4);
    expect(() => scoreQuiz(answers)).toThrow();
  });

  it("rejects duplicate answers for the same question", () => {
    const answers = fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]);
    answers[1].questionId = answers[0].questionId;
    expect(() => scoreQuiz(answers)).toThrow();
  });

  it("keeps matchPercent between zero and one hundred", () => {
    const result = scoreQuiz(fullAnswers(["apps", "webapp", "webtools", "devjob", "realprojects"]));
    expect(result.matchPercent).toBeGreaterThanOrEqual(0);
    expect(result.matchPercent).toBeLessThanOrEqual(100);
  });
});
