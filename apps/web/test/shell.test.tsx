import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import type { ComponentType } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FatalErrorPage, RouteErrorPage } from '@/app/StatusPages.tsx';
import { useCarSession } from '@/features/lessons/classes-and-objects/session.ts';
import { activateLocale, createI18n } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const html = document.documentElement;

describe('languages', () => {
  it.each([
    ['of the browser on the first visit', null, '/', '/ar', 'rtl'],
    ['used last on later visits', 'en', '/roadmap', '/en/roadmap', 'ltr'],
  ] as const)('opens in the language %s', async (_, locale, address, opened, direction) => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['ar-EG', 'en']);
    usePreferences.setState({ locale });
    const { router } = await renderApp(address);
    expect(router.state.location.pathname).toBe(opened);
    expect([html.lang, html.dir]).toEqual([locale ?? 'ar', direction]);
  });

  it('switches the language on the same page and keeps the cars', async () => {
    const { user, router, follow } = await renderApp('/en/learn/classes-and-objects/build');
    await user.click(screen.getByRole('button', { name: 'Build a car' }));
    await follow('العربية');
    expect(screen.getByRole('heading', { level: 1, name: 'اصنع سيارتين' })).toBeVisible();
    expect(router.state.location.pathname).toBe('/ar/learn/classes-and-objects/build');
    expect(screen.getByRole('radio', { name: 'السيارة A' })).toBeChecked();
    expect(usePreferences.getState().locale).toBe('ar');
  });

  it('explains why a planned language shows the English page', async () => {
    const { user, router } = await renderApp('/fr/roadmap');
    expect(router.state.location.pathname).toBe('/en/roadmap');
    const notice = screen.getByText(/^Français is planned but not available yet/);
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.getByRole('main')).toHaveFocus();
    await waitFor(() => expect(notice).not.toBeInTheDocument());
  });
});

describe('display settings', () => {
  it('change the theme, the movement and the text size, and can be reset', async () => {
    const { user } = await renderApp('/en/roadmap');
    await user.click(screen.getByRole('button', { name: 'Display' }));
    const choose = async (group: string, option: string) =>
      user.click(
        within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }),
      );

    await choose('Theme', 'Dark');
    await choose('Animation', 'Off');
    await choose('Text size', 'Extra large');
    expect(html.dataset).toMatchObject({ theme: 'dark', motion: 'off', textSize: 'extra-large' });
    expect(JSON.parse(localStorage.getItem('objectverse.preferences') ?? '')).toMatchObject({
      theme: 'dark',
      motion: 'off',
      textSize: 'extra-large',
    });

    usePreferences.setState({ mode: 'developer' });
    await user.click(screen.getByRole('button', { name: 'Reset display settings' }));
    expect(html.dataset).toMatchObject({ theme: 'light', motion: 'full', textSize: 'normal' });
    expect(usePreferences.getState().mode).toBe('developer');
  });

  it('close with the Escape key', async () => {
    const { user } = await renderApp('/en/roadmap');
    await user.click(screen.getByRole('button', { name: 'Display' }));
    // The browser turns Escape into a close event. jsdom has no dialogs, so the test sends it.
    fireEvent(screen.getByRole('dialog'), new Event('close'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('the start page', () => {
  it('answers the prediction by starting one of two cars', async () => {
    const { user } = await renderApp('/en');
    const experiment = within(screen.getByRole('region', { name: 'The two-car experiment' }));
    const engines = () =>
      experiment
        .getAllByRole('img', { name: /car seen from the side/ })
        .map((car) => /Engine (on|off)/.exec(car.getAttribute('aria-label') ?? '')?.at(1));
    expect(engines()).toEqual(['off', 'off']);
    await user.click(experiment.getByRole('button', { name: 'Start too' }));
    expect(engines()).toEqual(['on', 'off']);
    expect(experiment.getByText('Car B stayed off.')).toBeInTheDocument();
    expect(document.activeElement).toContainElement(
      experiment.getByRole('link', { name: 'Start the first lesson' }),
    );
    await user.click(experiment.getByRole('button', { name: 'Try it again' }));
    expect(engines()).toEqual(['off', 'off']);
  });

  it('shows one event as picture, state, code and words', async () => {
    const { user } = await renderApp('/en');
    await user.click(screen.getByRole('button', { name: 'Start engine' }));
    await user.click(screen.getByRole('button', { name: 'Accelerate' }));
    expect(screen.getByRole('img', { name: /Engine on, 10 km\/h/ })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /^Speed 10 km\/h/ })).toBeInTheDocument();
    expect(screen.getByText(/^Car A went from 0 to 10/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'The program so far' })).toHaveTextContent(
      /car_a\.accelerate\(\)\s*$/,
    );
    // A demonstration on the start page must not count as progress in the lesson.
    expect(useCarSession.getState().timeline.lastIndex).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('row', { name: /^Speed 0 km\/h 0 km\/h/ })).toBeInTheDocument();
  });

  it('lets visitors stop the cars in both demonstrations', async () => {
    const { user } = await renderApp('/en');
    act(() => usePreferences.setState({ motion: 'full' }));
    const pauseButtons = () => screen.queryAllByRole('button', { name: 'Pause movement' });
    expect(pauseButtons()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Stay off' }));
    await user.click(screen.getByRole('button', { name: 'Start engine' }));
    expect(pauseButtons()).toHaveLength(2);
    for (const pause of pauseButtons()) await user.click(pause);
    expect(screen.getAllByRole('button', { name: 'Resume movement' })).toHaveLength(2);

    act(() => usePreferences.setState({ motion: 'off' }));
    expect(screen.queryByRole('button', { name: /movement/ })).not.toBeInTheDocument();
  });

  it('invites returning learners to continue', async () => {
    useCarSession.getState().visit('code');
    await renderApp('/en');
    expect(screen.getByRole('link', { name: 'Continue the lesson' })).toBeInTheDocument();
  });
});

describe('the address of the lessons', () => {
  it.each([
    ['a new visitor', null],
    ['a lesson that no longer exists', 'a-removed-lesson'],
    ['the lesson that was open last', 'classes-and-objects'],
  ])('opens the step where the learner stopped, for %s', async (_, lastLesson) => {
    usePreferences.setState({ lastLesson });
    useCarSession.getState().visit('code');
    const { router } = await renderApp('/en/learn');
    expect(router.state.location.pathname).toBe('/en/learn/classes-and-objects/code');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The same idea in code');
  });
});

describe('the roadmap', () => {
  it('lists every module and opens only the ones that exist', async () => {
    await renderApp('/en/roadmap');
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(19);
    expect(screen.getAllByText('Planned')).toHaveLength(12);
    expect(
      screen
        .getAllByRole('link', { name: 'Open the lesson' })
        .map((link) => link.getAttribute('href')),
    ).toEqual([
      '/en/learn/classes-and-objects',
      '/en/learn/encapsulation',
      '/en/learn/abstraction',
      '/en/learn/inheritance',
      '/en/learn/polymorphism',
      '/en/learn/object-relationships',
      '/en/learn/names-and-objects',
    ]);
  });

  it('shows how far a learner has come', async () => {
    useCarSession.getState().moveOn('blueprint');
    useCarSession.getState().visit('build');
    await renderApp('/en/roadmap');
    expect(screen.getByText('1 of 9 steps done')).toBeInTheDocument();
  });
});

describe('when something goes wrong', () => {
  it('keeps the navigation around a page that does not exist', async () => {
    await renderApp('/en/nowhere');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('This page does not exist');
    expect(screen.getByRole('link', { name: 'Roadmap' })).toBeInTheDocument();
    expect(document.title).toBe('This page does not exist · ObjectVerse');
  });

  const failingRoute = (ErrorBoundary: ComponentType) =>
    createMemoryRouter([
      {
        path: '/',
        loader: () => {
          throw new Error('offline');
        },
        ErrorBoundary,
      },
    ]);

  it('offers to reload when a page fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const i18n = await createI18n();
    await activateLocale(i18n, 'en');
    render(
      <I18nextProvider i18n={i18n}>
        <RouterProvider router={failingRoute(RouteErrorPage)} />
      </I18nextProvider>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('The page could not be shown.');
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();
  });

  it('has a last page that needs no dictionary and speaks both languages', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<RouterProvider router={failingRoute(FatalErrorPage)} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Something went wrong.*تعذّر/s);
  });
});

it('describes every page and links to its other language version', async () => {
  await renderApp('/en/roadmap');
  expect(document.title).toBe('Roadmap · ObjectVerse');
  const alternates = document.head.querySelectorAll('link[rel="alternate"]');
  expect([...alternates].map((link) => link.getAttribute('href'))).toEqual([
    'http://localhost:3000/en/roadmap',
    'http://localhost:3000/ar/roadmap',
  ]);
});
