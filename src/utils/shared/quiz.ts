export type Level = 'Easy' | 'Medium' | 'Hard';

export interface QuizQuestion {
  id: string;
  topic: string;
  level: Level;
  /** Names the question in the list of all questions. */
  title: string;
  prompt: string;
  /** The same code in each language. */
  code?: Record<string, string>;
  choices: string[];
  answer: string;
  /** Paragraphs. Text in backticks is shown as code. */
  explanation: string[];
  link: { href: string; title: string };
}

const levels: Level[] = ['Easy', 'Medium', 'Hard'];

/** The questions of a round, easy ones first. */
export const pickQuestions = (questions: QuizQuestion[], topic: string, level: string) =>
  questions
    .filter((item) => (!topic || item.topic === topic) && (!level || item.level === level))
    .sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level));

export const topicsOf = (questions: QuizQuestion[]) => [
  ...new Set(questions.map(({ topic }) => topic)),
];
