import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { expect } from 'vitest';
import { createRoutes } from '@/app/router.tsx';
import { createI18n } from '@/i18n/i18n.ts';

/**
 * The first page of a test file also loads and transforms its modules. With coverage that took up to
 * 0.9 seconds on a Mac, close to the one second that `waitFor` allows, and a runner of GitHub needed
 * longer on December 22, 2026. Four seconds stay below the five that a test may take.
 */
const ARRIVAL_MS = 4000;

/**
 * Does something that opens a page and waits until it has arrived. The heading appears first. The
 * title, the focus and the progress follow together, so the title says when all of them are done.
 */
async function arriveAfter(open: () => unknown): Promise<void> {
  document.title = '';
  await open();
  await waitFor(() => expect(document.title).not.toBe(''), { timeout: ARRIVAL_MS });
}

/** The first list of programming languages on the page. Every list shows the same choice. */
export const languageList = (): HTMLElement => {
  const [list] = screen.getAllByRole('combobox', { name: 'Programming language' });
  if (!list) throw new Error('No list of programming languages on the page');
  return list;
};

/** Opens an address in the whole application: real routes, dictionaries, content and stores. */
export async function renderApp(address: string) {
  const i18n = await createI18n();
  const router = createMemoryRouter(createRoutes(i18n), { initialEntries: [address] });
  const user = userEvent.setup();
  await arriveAfter(() =>
    render(
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={router} />
      </I18nextProvider>,
    ),
  );
  const follow = (link: string) =>
    arriveAfter(() => user.click(screen.getByRole('link', { name: link })));
  /** Starts the open lesson over, with its button and the confirmation. */
  const startOver = async () => {
    await user.click(screen.getByRole('button', { name: 'Start the lesson over' }));
    await user.click(screen.getByRole('button', { name: 'Clear and start over' }));
  };
  return { router, user, follow, startOver };
}
