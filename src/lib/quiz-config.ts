export const tracks = ["FULLSTACK", "UIUX", "PYTHON_AI"] as const;
export type Track = (typeof tracks)[number];
export type ScoreVector = readonly [number, number, number];
export type QuizOption = { id: string; label: string; scores: ScoreVector };
export type QuizQuestion = { id: string; prompt: string; options: readonly QuizOption[] };

export const quizQuestions: readonly QuizQuestion[] = [
  { id: "q1", prompt: "What do you enjoy most?", options: [
    { id: "apps", label: "Building complete apps, front and back", scores: [3,0,0] },
    { id: "design", label: "Designing how things look and feel", scores: [0,3,0] },
    { id: "data", label: "Working with data, models and automation", scores: [0,0,3] },
    { id: "unsure", label: "Not sure yet", scores: [1,1,1] },
  ]},
  { id: "q2", prompt: "Pick your ideal first project.", options: [
    { id: "webapp", label: "A booking or shopping web app", scores: [3,0,1] },
    { id: "figma", label: "Redesign an app's screens in Figma", scores: [0,3,0] },
    { id: "model", label: "A chatbot or prediction model", scores: [1,0,3] },
    { id: "mix", label: "A bit of everything", scores: [1,1,1] },
  ]},
  { id: "q3", prompt: "Which tools have you used?", options: [
    { id: "webtools", label: "HTML, CSS, JavaScript or React", scores: [2,1,0] },
    { id: "designtools", label: "Figma or other design tools", scores: [0,3,0] },
    { id: "pytools", label: "Python, pandas or ML libraries", scores: [0,0,3] },
    { id: "none", label: "None yet", scores: [0,1,0] },
  ]},
  { id: "q4", prompt: "What do you want after the internship?", options: [
    { id: "devjob", label: "A developer job", scores: [2,0,1] },
    { id: "portfolio", label: "A strong design portfolio", scores: [0,3,0] },
    { id: "aijob", label: "To work in AI or data", scores: [1,0,3] },
    { id: "product", label: "To build my own product", scores: [2,1,1] },
  ]},
  { id: "q5", prompt: "How much have you built so far?", options: [
    { id: "nothing", label: "Nothing yet", scores: [1,1,0] },
    { id: "tutorials", label: "Followed tutorials", scores: [1,1,1] },
    { id: "smallprojects", label: "A few small projects", scores: [2,1,2] },
    { id: "realprojects", label: "Real projects with Git", scores: [2,1,2] },
  ]},
];
