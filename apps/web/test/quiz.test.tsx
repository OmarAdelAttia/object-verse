import english from '@content/lessons/classes-and-objects/en.json';
import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useCarSession } from '@/features/lessons/classes-and-objects/session.ts';
import { renderApp } from './renderApp.tsx';

const QUIZ = '/en/learn/classes-and-objects/quiz';
const { quiz } = english;

/** Two questions ask the same thing about different programs, so they are found by position. */
const question = (index: number) =>
  within(screen.getAllByRole('group', { name: /^Question \d of 6/ })[index]!);

async function answer(user: UserEvent, choose: (correct: string, index: number) => string | null) {
  for (const [index, { options, correct }] of quiz.entries()) {
    const chosen = options.find(({ id }) => id === choose(correct, index));
    if (chosen) await user.click(question(index).getByRole('radio', { name: chosen.label }));
  }
}

describe('the quiz', () => {
  it('asks before it accepts unanswered questions, and names them', async () => {
    const { user } = await renderApp(QUIZ);
    await answer(user, (correct, index) => (index === 0 ? correct : null));
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Questions 2, 3, 4, 5, and 6 are still open. Answer them first, or check now',
    );
    await user.click(screen.getByRole('button', { name: 'Check now' }));
    expect(screen.getByRole('heading', { name: '1 of 6 correct' })).toHaveFocus();
    expect(screen.getAllByText('You did not answer this question.')).toHaveLength(5);
  });

  it('praises a perfect result and shows the recap', async () => {
    const { user } = await renderApp(QUIZ);
    await answer(user, (correct) => correct);
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    expect(screen.getByRole('heading', { name: '6 of 6 correct' })).toBeInTheDocument();
    expect(screen.getByText(/^Every answer is correct/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What to remember' })).toBeInTheDocument();
  });

  it('explains every answer, not only the chosen one', async () => {
    const { user } = await renderApp(QUIZ);
    await answer(user, (correct) => correct);
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    for (const [index, { options }] of quiz.entries()) {
      for (const { label, feedback } of options) {
        const option = question(index).getByRole('radio', { name: new RegExp(`^${label}`) });
        expect(option).toHaveAccessibleDescription(feedback);
        expect(option).toBeDisabled();
      }
    }
  });

  it('links to the concepts behind wrong answers', async () => {
    const { user, router, follow } = await renderApp(QUIZ);
    await answer(user, (correct, index) => (index === 4 ? 'definition' : correct));
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    await follow('Constructor');
    expect(router.state.location).toMatchObject({
      pathname: '/en/learn/classes-and-objects/concepts',
      hash: '#concept-constructor',
    });
    const heading = screen.getByRole('heading', { name: 'Constructor' });
    expect(heading.closest('article')).toHaveFocus();
  });

  it('can be repeated from the first question, without the old answers', async () => {
    const { user } = await renderApp(QUIZ);
    await answer(user, (correct, index) => (index === 0 ? correct : null));
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    await user.click(screen.getByRole('button', { name: 'Check now' }));
    await user.click(screen.getByRole('button', { name: 'Answer again' }));
    expect(screen.getByRole('group', { name: /^Question 1 of 6/ })).toHaveFocus();
    expect(screen.queryAllByRole('radio', { checked: true, name: /design|state/ })).toEqual([]);
    expect(screen.getByRole('button', { name: 'Check my answers' })).toBeInTheDocument();
    // Nobody has tried to finish the new round yet, so nothing is missing.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('leaves the focus alone when a finished quiz is opened again', async () => {
    useCarSession.getState().submitQuiz();
    await renderApp(QUIZ);
    expect(screen.getByRole('heading', { name: '0 of 6 correct' })).not.toHaveFocus();
  });

  it('hides the output of a program until the answers are checked', async () => {
    const { user } = await renderApp(QUIZ);
    expect(screen.queryByText('Prints')).not.toBeInTheDocument();
    await answer(user, (correct) => correct);
    await user.click(screen.getByRole('button', { name: 'Check my answers' }));
    expect(screen.getAllByText('Prints')).toHaveLength(2);
  });
});
