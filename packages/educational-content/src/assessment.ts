import type { QuizQuestion } from './lesson-schema.ts';

/** Chosen option per question id. A missing entry is an unanswered question. */
export type QuizAnswers = Readonly<Record<string, string>>;

export interface QuizResult {
  readonly correct: number;
  readonly total: number;
  readonly unanswered: readonly string[];
  /** Concepts with at least one wrong or missing answer, in the order they were asked. */
  readonly conceptsToReview: readonly string[];
}

const isCorrect = (question: QuizQuestion, answers: QuizAnswers): boolean =>
  answers[question.id] === question.correct;

export function gradeQuiz(questions: readonly QuizQuestion[], answers: QuizAnswers): QuizResult {
  const missed = questions.filter((question) => !isCorrect(question, answers));
  return {
    correct: questions.length - missed.length,
    total: questions.length,
    unanswered: questions.filter(({ id }) => answers[id] === undefined).map(({ id }) => id),
    conceptsToReview: [...new Set(missed.map(({ concept }) => concept))],
  };
}
