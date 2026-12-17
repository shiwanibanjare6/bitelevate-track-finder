import { describe, expect, it } from "vitest";
import { quizQuestions } from "./quiz-config";
import { scoreQuiz } from "./scoring";
const answers = (id: string) => quizQuestions.map((q) => ({ questionId: q.id, optionId: id }));
describe("scoreQuiz", () => {
  it("recommends Full-Stack for app building", () => { expect(scoreQuiz(answers("apps").map((a, i) => ({ ...a, optionId: ["apps","webapp","webtools","devjob","realprojects"][i] })).slice(0, 5)).toHaveProperty("recommended", "FULLSTACK"); });
  it("recommends UI/UX for design choices", () => { expect(scoreQuiz(quizQuestions.map((q) => ({ questionId: q.id, optionId: ["design","figma","designtools","portfolio","tutorials"][quizQuestions.indexOf(q)] }))).recommended).toBe("UIUX"); });
  it("recommends Python and AI for data choices", () => { expect(scoreQuiz(quizQuestions.map((q) => ({ questionId: q.id, optionId: ["data","model","pytools","aijob","smallprojects"][quizQuestions.indexOf(q)] }))).recommended).toBe("PYTHON_AI"); });
  it("uses Full-Stack then Python tie priority", () => { expect(scoreQuiz(quizQuestions.map((q) => ({ questionId: q.id, optionId: "unsure" }))).recommended).toBe("FULLSTACK"); });
  it("rejects invalid options", () => { expect(() => scoreQuiz(quizQuestions.map((q) => ({ questionId: q.id, optionId: "bad" })))).toThrow(); });
  it("rejects missing answers", () => { expect(() => scoreQuiz([])).toThrow(); });
});
