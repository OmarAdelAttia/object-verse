import { describe, expect, it } from 'vitest';
import { gradeQuiz, type QuizQuestion } from '../src/index.ts';

const question = (id: string, concept: string): QuizQuestion => ({
  id,
  concept,
  question: `Question ${id}`,
  correct: 'right',
  options: [
    { id: 'right', label: 'Right', feedback: 'Yes' },
    { id: 'wrong', label: 'Wrong', feedback: 'No' },
  ],
});
const questions = [
  question('one', 'state'),
  question('two', 'identity'),
  question('three', 'identity'),
];

describe('grading', () => {
  it('counts correct answers', () => {
    const answers = { one: 'right', two: 'right', three: 'right' };
    expect(gradeQuiz(questions, answers)).toEqual({
      correct: 3,
      total: 3,
      unanswered: [],
      conceptsToReview: [],
    });
  });

  it('lists each concept to review once', () => {
    const result = gradeQuiz(questions, { one: 'right', two: 'wrong', three: 'wrong' });
    expect(result.correct).toBe(1);
    expect(result.conceptsToReview).toEqual(['identity']);
  });

  it('treats a missing answer as not correct, and reports it', () => {
    const result = gradeQuiz(questions, { two: 'right' });
    expect(result).toEqual({
      correct: 1,
      total: 3,
      unanswered: ['one', 'three'],
      conceptsToReview: ['state', 'identity'],
    });
  });

  it('handles an empty quiz', () => {
    expect(gradeQuiz([], {})).toEqual({
      correct: 0,
      total: 0,
      unanswered: [],
      conceptsToReview: [],
    });
  });

  it('counts an answer that is not an option as wrong', () => {
    expect(gradeQuiz([question('one', 'state')], { one: 'sideways' }).correct).toBe(0);
  });
});
