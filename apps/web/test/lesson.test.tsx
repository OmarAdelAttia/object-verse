import { inLanguage, sourceName, type LessonFile } from '@objectverse/educational-content';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it, vi } from 'vitest';
import lesson from '@content/lessons/classes-and-objects/en.json';
import references from '@content/references/classes-and-objects.json';
import { AboutLesson } from '@/features/learning/steps/AboutLesson.tsx';
import { examples } from '@/features/lessons/classes-and-objects/examples.ts';
import { useCarSession } from '@/features/lessons/classes-and-objects/session.ts';
import { activateLocale, createI18n } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { languageList, renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/classes-and-objects';

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const workshop = () => screen.getByRole('region', { name: 'Car workshop' });
const caption = () => within(workshop()).getByRole('status');

/** Reads one row of the state table, for example `['On', 'Off']` for the engines of two cars. */
function stateOf(attribute: string): string[] {
  const row = screen.getByRole('row', { name: new RegExp(`^${attribute}`) });
  return within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent.replace(' (changed)', ''));
}

/** Lets time pass while fake timers are in use. */
const wait = (milliseconds: number) =>
  act(() => {
    vi.advanceTimersByTime(milliseconds);
  });

/** Finds a statement that syntax colors have split into several elements. */
const statement = (code: string) =>
  screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === code);

/** Opens a lesson step and performs actions in the workshop. Movement is off to save time. */
async function openStep(step: string, ...actions: string[]) {
  usePreferences.setState({ motion: 'off' });
  const app = await renderApp(`${LESSON}/${step}`);
  for (const action of actions) await app.user.click(button(action));
  return app;
}

const TWO_CARS = ['Build a car', 'Build a car'] as const;

const urlsOf = (check: string) =>
  references.filter((reference) => reference.check === check).map(({ url }) => url);
const urlOf = (id: string) => references.find((reference) => reference.id === id)?.url;

describe('the workshop', () => {
  it('shows the blueprint until the first car exists', async () => {
    const { user } = await openStep('blueprint');
    expect(screen.getByRole('img', { name: /^Line drawing of a car/ })).toBeInTheDocument();
    expect(screen.getByText(/so there is no state to show/)).toBeInTheDocument();
    await user.click(button('Build a car'));
    expect(screen.queryByRole('img', { name: /^Line drawing/ })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: /^Red car seen from the side/ })).toBeInTheDocument();
  });

  it('changes one car and shows that the other stays the same', async () => {
    await openStep('experiment', ...TWO_CARS, 'Start engine', 'Accelerate', 'Accelerate');
    expect(stateOf('Engine')).toEqual(['On', 'Off']);
    expect(stateOf('Speed')).toEqual(['20 km/h', '0 km/h']);
    expect(stateOf('Fuel')).toEqual(['8 of 10', '10 of 10']);
    expect(caption()).toHaveTextContent(
      'Car A went from 10 to 20 km/h. Car A now has 8 of 10 units of fuel. Car B did not change.',
    );
    expect(within(workshop()).getByText('No change')).toBeInTheDocument();
  });

  it('works on the car that is selected', async () => {
    const { user } = await openStep('experiment', ...TWO_CARS);
    await user.click(screen.getByRole('radio', { name: 'Car B' }));
    expect(screen.getByRole('group', { name: 'Actions for Car B' })).toBeInTheDocument();
    await user.click(button('Paint green'));
    expect(stateOf('Color')).toEqual(['Red', 'Green']);
    expect(button('Paint green')).toHaveAttribute('aria-pressed', 'true');
  });

  it('explains a refused action and leaves the state alone', async () => {
    await openStep('experiment', 'Build a car', 'Accelerate');
    expect(caption()).toHaveTextContent(
      'Refused: Car A cannot accelerate while its engine is off.',
    );
    expect(stateOf('Speed')).toEqual(['0 km/h']);
    expect(screen.getByText('Find an action that is refused')).toHaveTextContent('(done)');
  });

  it('builds at most four cars and says why', async () => {
    await openStep('build', ...TWO_CARS, ...TWO_CARS, 'Build a car');
    expect(screen.getAllByRole('radio', { name: /^Car [A-D]$/ })).toHaveLength(4);
    expect(caption()).toHaveTextContent('there is room for 4 cars');
  });

  it('removes a car and gives the next one a new name', async () => {
    const { user } = await openStep('build', ...TWO_CARS, 'Remove');
    // Pressing the same key again must not remove the next car by accident.
    expect(screen.getByRole('group', { name: 'Actions for Car B' })).toHaveFocus();
    const carA = () => screen.queryByRole('radio', { name: 'Car A' });
    await waitFor(() => expect(carA(), 'Car A fades out first').not.toBeInTheDocument());
    await user.click(button('Build a car'));
    expect(screen.getByRole('radio', { name: 'Car C' })).toBeInTheDocument();
  });

  it('lets the keyboard reach the state table as soon as it can be too wide', async () => {
    const { user } = await openStep('build', 'Build a car');
    const name = 'State of every car at this step';
    expect(screen.queryByRole('region', { name })).not.toBeInTheDocument();
    await user.click(button('Build a car'));
    expect(screen.getByRole('region', { name })).toHaveAttribute('tabindex', '0');
  });

  it('can be cleared', async () => {
    await openStep('build', ...TWO_CARS, 'Clear the workshop');
    expect(caption()).toHaveTextContent('No car has been built yet.');
  });

  it('does not offer full screen where the browser cannot do it', async () => {
    await openStep('build');
    expect(screen.queryByRole('button', { name: 'Full screen' })).not.toBeInTheDocument();
  });

  it('survives a browser that refuses full screen', async () => {
    const enter = vi.fn(() => Promise.reject(new TypeError('Not allowed')));
    Object.defineProperty(document, 'fullscreenEnabled', { value: true, configurable: true });
    HTMLElement.prototype.requestFullscreen = enter;
    try {
      const { user } = await openStep('build');
      await user.click(button('Full screen'));
      expect(enter).toHaveBeenCalledOnce();
      expect(button('Full screen')).toBeInTheDocument();
    } finally {
      Reflect.deleteProperty(document, 'fullscreenEnabled');
      Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen');
    }
  });

  it('can stop everything that moves by itself', async () => {
    const { user } = await openStep('build', 'Build a car');
    act(() => usePreferences.setState({ motion: 'full' }));
    expect(screen.queryByRole('button', { name: 'Pause movement' })).not.toBeInTheDocument();
    await user.click(button('Start engine'));
    await user.click(button('Pause movement'));
    expect(button('Resume movement')).toBeInTheDocument();
  });

  it('shows speed as lines behind the car when movement is reduced', async () => {
    await openStep('build', 'Build a car', 'Start engine', 'Accelerate', 'Accelerate');
    const picture = screen.getByRole('img', { name: /^Red car/ });
    expect(picture.querySelectorAll('i')).toHaveLength(2);
  });
});

describe('the timeline', () => {
  it('goes back and forward without losing anything', async () => {
    const { user } = await openStep('replay', ...TWO_CARS, 'Start engine');
    await user.click(button('Previous step'));
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument();
    expect(stateOf('Engine')).toEqual(['Off', 'Off']);
    await user.click(button('Next step'));
    expect(stateOf('Engine')).toEqual(['On', 'Off']);
    await user.click(button('Back to the start'));
    expect(screen.getByText('Step 0 of 3')).toBeInTheDocument();
  });

  it('keeps the focus on a button that has reached the end of the recording', async () => {
    const { user } = await openStep('replay', 'Build a car');
    await user.click(button('Previous step'));
    expect(button('Previous step')).toHaveAttribute('aria-disabled', 'true');
    expect(button('Previous step')).toHaveFocus();
    await user.click(button('Previous step'));
    expect(screen.getByText('Step 0 of 1')).toBeInTheDocument();
  });

  it('can be scrubbed, and says what happened at each position', async () => {
    await openStep('replay', ...TWO_CARS, 'Start engine');
    const slider = screen.getByRole('slider', { name: 'Timeline' });
    fireEvent.change(slider, { target: { value: '1' } });
    expect(slider).toHaveAttribute(
      'aria-valuetext',
      'Step 1 of 3. Car A was built. It is red, parked and switched off.',
    );
  });

  it('drops the undone future when the learner does something else', async () => {
    const { user } = await openStep('replay', ...TWO_CARS, 'Start engine', 'Previous step');
    await user.click(button('Paint blue'));
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument();
    expect(stateOf('Engine')).toEqual(['Off', 'Off']);
  });

  it('plays the recording from the beginning and stops at its end', async () => {
    await openStep('replay', ...TWO_CARS);
    vi.useFakeTimers();
    try {
      fireEvent.click(button('Play'));
      expect(screen.getByText('Step 0 of 2')).toBeInTheDocument();
      wait(2200);
      expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText('Playback speed'), { target: { value: '2' } });
      wait(1100);
      expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
      expect(button('Play')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('can be paused', async () => {
    await openStep('replay', ...TWO_CARS);
    vi.useFakeTimers();
    try {
      fireEvent.click(button('Play'));
      fireEvent.click(button('Pause'));
      wait(10_000);
      expect(screen.getByText('Step 0 of 2')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('stops when the page is hidden, so that it does not play on behind another tab', async () => {
    await openStep('replay', ...TWO_CARS);
    const visibility = vi.spyOn(document, 'visibilityState', 'get');
    vi.useFakeTimers();
    try {
      fireEvent.click(button('Play'));
      wait(2200);
      visibility.mockReturnValue('hidden');
      fireEvent(document, new Event('visibilitychange'));
      wait(10_000);
      visibility.mockReturnValue('visible');
      fireEvent(document, new Event('visibilitychange'));
      expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
      expect(button('Play')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('offers an example to learners who have nothing to replay', async () => {
    const { user } = await openStep('replay');
    await user.click(button('Load an example run'));
    expect(workshop()).toHaveFocus();
    expect(screen.getByText('Step 0 of 7')).toBeInTheDocument();
    expect(screen.queryByText(/nothing to replay yet/)).not.toBeInTheDocument();
  });

  it('is also available as text that leads to each step', async () => {
    const { user } = await openStep('replay', ...TWO_CARS, 'Start engine');
    await user.click(screen.getByRole('tab', { name: 'Transcript' }));
    const entries = within(screen.getByRole('tabpanel')).getAllByRole('button');
    expect(entries.map((entry) => entry.textContent)).toEqual([
      'StartThe blueprint is ready. No car has been built yet.',
      '1Car A was built. It is red, parked and switched off.',
      '2Car B was built. It is red, parked and switched off. Car A did not change.',
      '3The engine of Car A started. Car B did not change.',
    ]);
    await user.click(entries[1]!);
    expect(entries[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });
});

describe('two kinds of explanation', () => {
  it('names everything as the code does in Developer mode, with the same cars', async () => {
    const { user } = await openStep('experiment', ...TWO_CARS, 'Start engine');
    await user.click(screen.getByRole('radio', { name: 'Developer' }));
    expect(button('switch_off()')).toBeInTheDocument();
    expect(stateOf('Identity')).toEqual(['object #1', 'object #2']);
    expect(stateOf('engine_on')).toEqual(['True', 'False']);

    await user.selectOptions(languageList(), 'TypeScript');
    expect(await screen.findByRole('button', { name: 'switchOff()' })).toBeInTheDocument();
    expect(stateOf('engineOn')).toEqual(['true', 'false']);

    // JavaScript names everything as TypeScript does, so only its code tells that it has arrived.
    await user.selectOptions(languageList(), 'JavaScript');
    await act(() => examples.load('javascript'));
    expect(button('switchOff()')).toBeInTheDocument();
    expect(stateOf('engineOn')).toEqual(['true', 'false']);

    // So does Java.
    await user.selectOptions(languageList(), 'Java');
    await act(() => examples.load('java'));
    expect(button('switchOff()')).toBeInTheDocument();
    expect(stateOf('engineOn')).toEqual(['true', 'false']);

    // C# starts the names of methods and properties with a capital.
    await user.selectOptions(languageList(), 'C#');
    await act(() => examples.load('csharp'));
    expect(button('SwitchOff()')).toBeInTheDocument();
    expect(stateOf('EngineOn')).toEqual(['true', 'false']);
  });

  it('labels the blueprint with the names from the code', async () => {
    usePreferences.setState({ mode: 'developer' });
    await openStep('blueprint');
    const drawing = screen.getByRole('img', { name: /^Line drawing/ });
    expect(drawing).toHaveTextContent('engine_on');
  });

  it('writes the recording as a program and marks the line that runs', async () => {
    const { user } = await openStep('experiment', ...TWO_CARS, 'Start engine', 'Previous step');
    await user.click(screen.getByRole('tab', { name: 'Code' }));
    const program = screen.getByRole('region', { name: 'The program so far' });
    expect(program).toHaveTextContent('car_a = Car("red") car_b = Car("red") car_a.start()');
    const active = program.querySelectorAll('[data-active="true"]');
    expect([...active].map((line) => line.textContent.trim())).toEqual(['car_b = Car("red")']);

    // Java declares each name with its type.
    await user.selectOptions(languageList(), 'Java');
    await act(() => examples.load('java'));
    expect(program).toHaveTextContent(
      'Car carA = new Car("red"); Car carB = new Car("red"); carA.start();',
    );

    // C# lets `var` take the type of the new object, and starts a method with a capital.
    await user.selectOptions(languageList(), 'C#');
    await act(() => examples.load('csharp'));
    expect(program).toHaveTextContent(
      'var carA = new Car("red"); var carB = new Car("red"); carA.Start();',
    );
  });
});

describe('the prediction', () => {
  it('asks for an answer first and then shows what really happens', async () => {
    const { user } = await openStep('predict');
    expect(screen.queryByRole('button', { name: 'Start Car A and see' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Start too' }));
    await user.click(button('Start Car A and see'));
    expect(screen.getByText('You predicted: Start too')).toBeInTheDocument();
    expect(stateOf('Engine')).toEqual(['On', 'Off']);
    const result = screen.getByRole('region', { name: 'What happened' });
    expect(result).toHaveFocus();
    expect(result).toHaveAccessibleDescription(/does not connect the cars built from it/);

    await user.click(button('Predict again'));
    expect(screen.getByRole('group', { name: 'When Car A starts, Car B will…' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Start too' })).not.toBeChecked();
  });
});

describe('the concepts', () => {
  it('keeps definitions one click away in Real life mode and open in Developer mode', async () => {
    const { user } = await openStep('concepts');
    const concept = screen.getByRole('heading', { name: 'Object' }).closest('article');
    if (!concept) throw new Error('The concept has no article');
    expect(within(concept).getByRole('group')).not.toHaveAttribute('open');
    await user.click(screen.getByRole('radio', { name: 'Developer' }));
    expect(within(concept).queryByRole('group')).not.toBeInTheDocument();
    expect(within(concept).getByText('Definition')).toBeInTheDocument();
  });

  // ADR 0025: a learner finds the sources of the texts that they read.
  it('links to the confirmed sources of the chosen programming language, and to no other', async () => {
    usePreferences.setState({ mode: 'developer' });
    const { user } = await openStep('concepts');
    const links = () => screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    // Cited for every language, cited for JavaScript only, and cited by no concept but needed by
    // the learners of JavaScript and TypeScript.
    const [everybody, fields, memory] = [
      'python-classes',
      'mdn-public-class-fields',
      'mdn-memory',
    ].map(urlOf);
    expect(links()).toContain(everybody);
    expect(links()).not.toContain(fields);
    expect(links()).not.toContain(memory);

    await user.selectOptions(languageList(), 'JavaScript');
    await act(() => examples.load('javascript'));
    expect(links()).toEqual(expect.arrayContaining([everybody, fields, memory]));
    for (const url of urlsOf('unconfirmed')) expect(links()).not.toContain(url);
  });

  // Several sections of one page are sources of this lesson. A link names its section too, so
  // that a list of the links tells them apart (WCAG 2.4.4).
  it('names each source by its page and its section', async () => {
    await openStep('concepts');
    const heading = screen.getByRole('heading', { name: 'Sources' });
    const list = within(heading.closest('section') ?? document.body).getByRole('list');
    const source = references.find(({ id }) => id === 'python-classes');
    if (!source) throw new Error('The lesson has no source python-classes');
    const link = within(list).getByRole('link', { name: sourceName(source) });
    expect(link).toHaveAttribute('href', source.url);
    expect(link.closest('li')).toHaveTextContent(`${source.organization}, ${sourceName(source)}`);
    const names = within(list)
      .getAllByRole('link')
      .map((item) => item.textContent);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('the note about reviews', () => {
  it.each([
    ['draft', 'ai-translated', /status: draft.* made with AI and has not been reviewed/],
    ['human-reviewed', 'original', /^Review status: reviewed by an instructor\.$/],
  ] as const)('says what the content file says: %s, %s', async (content, translation, note) => {
    const i18n = await createI18n();
    await activateLocale(i18n, 'en');
    render(
      <I18nextProvider i18n={i18n}>
        <AboutLesson
          lesson={{
            ...inLanguage(lesson as LessonFile, 'python'),
            review: { content, translation },
          }}
        />
      </I18nextProvider>,
    );
    expect(screen.getByText(/^Review status/)).toHaveTextContent(note);
  });
});

describe('reading the code', () => {
  it('follows the last action until the learner chooses a part', async () => {
    const { user } = await openStep('code', 'Build a car');
    const parts = within(screen.getByRole('group', { name: 'Choose a part of the class' }));
    expect(parts.getByRole('button', { pressed: true })).toHaveTextContent('Constructor');
    expect(screen.getByText('Your last action ran this part.')).toBeInTheDocument();

    await user.click(parts.getByRole('button', { name: 'Brake' }));
    expect(parts.getByRole('button', { pressed: true })).toHaveTextContent('Brake');
    expect(screen.queryByText('Your last action ran this part.')).not.toBeInTheDocument();

    await user.click(button('Start engine'));
    expect(parts.getByRole('button', { pressed: true })).toHaveTextContent('Start');
  });

  it('highlights the lines of the chosen part in every language', async () => {
    const { user } = await openStep('code');
    const highlighted = () =>
      [...document.querySelectorAll('[data-active="true"]')].map((line) => line.textContent.trim());
    await user.click(button('Accelerate'));
    expect(highlighted()[0]).toBe('def accelerate(self):');
    await user.selectOptions(languageList(), 'TypeScript');
    await waitFor(() => expect(highlighted()[0]).toBe('accelerate(): boolean {'));
    await user.selectOptions(languageList(), 'JavaScript');
    await waitFor(() => expect(highlighted()[0]).toBe('accelerate() {'));
    await user.selectOptions(languageList(), 'Java');
    await waitFor(() => expect(highlighted()[0]).toBe('public boolean accelerate() {'));
  });

  it('shows the output of the sharing mistake and of its repair', async () => {
    await openStep('code');
    expect(screen.getByText("['Cairo']")).toBeInTheDocument();
    expect(screen.getByText('[]')).toBeInTheDocument();
  });

  it('weighs up when a class is worth writing', async () => {
    await openStep('code');
    const { title, gains, costs, use, avoid } = lesson.whenToUse;
    expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    for (const [name, points] of [
      ['What you gain', gains],
      ['What it costs', costs],
      ['A good choice when', use],
      ['Better avoided when', avoid],
    ] as const) {
      const heading = screen.getByRole('heading', { level: 3, name });
      for (const point of points) expect(heading.parentElement).toHaveTextContent(point);
    }
  });

  it('copies code, and says so when the browser forbids it', async () => {
    const { user } = await openStep('code');
    const [copy] = screen.getAllByRole('button', { name: 'Copy code' });
    if (!copy) throw new Error('There is nothing to copy');
    await user.click(copy);
    expect(copy).toHaveTextContent('Copied');
    expect(await navigator.clipboard.readText()).toContain('class Car:');

    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    await user.click(copy);
    expect(copy).toHaveTextContent('Copying is blocked in this browser');
  });
});

describe('the new example', () => {
  it('starts over with the lesson, without an answer and without ringing', async () => {
    const { user, startOver } = await openStep('transfer');
    await user.click(screen.getAllByRole('radio', { name: 'Both phones' })[0]!);
    expect(screen.getAllByText('Ringing')).toHaveLength(1);
    await startOver();
    expect(screen.queryByText('Ringing')).not.toBeInTheDocument();
    expect(screen.getAllByRole('radio', { name: 'Both phones' })[0]).not.toBeChecked();
  });

  it('lets one of two phones ring, and one phone with two names', async () => {
    const { user } = await openStep('transfer');
    expect(screen.queryByText('Ringing')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'The rule' })).not.toBeInTheDocument();

    await user.click(screen.getAllByRole('radio', { name: 'Both phones' })[0]!);
    // The verdict has to reach people who cannot see its icon and color.
    expect(
      screen.getByRole('radio', { name: 'Both phones Your answer, not correct' }),
    ).toBeChecked();
    expect(screen.getAllByText('Ringing')).toHaveLength(1);
    const before = document.querySelector('[data-ringing="true"]')?.previousElementSibling;
    await user.click(button('Call again'));
    // Only a new picture plays its ringing animation from the beginning.
    expect(before).not.toBeInTheDocument();
    expect(screen.getAllByText('Ringing')).toHaveLength(1);
    expect(screen.getAllByText(/the same model, but not the same phone/)).not.toHaveLength(0);

    await user.click(screen.getByRole('radio', { name: 'A third phone' }));
    expect(statement('work_phone.ring()')).toBeInTheDocument();
    expect(screen.getAllByText('Ringing')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'The rule' })).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Phone A' }));
    expect(
      screen.getByRole('radio', { name: 'Phone A Correct answer' }),
    ).toHaveAccessibleDescription(/No third phone was ever made/);
  });
});

describe('moving through the lesson', () => {
  it('marks a step that was read when the learner moves on', async () => {
    const { follow, router } = await openStep('blueprint');
    expect(screen.getByText('0 of 9 steps done')).toBeInTheDocument();
    await follow('Next: Build two cars');
    expect(router.state.location.pathname).toBe(`${LESSON}/build`);
    expect(screen.getByRole('heading', { level: 1, name: 'Build two cars' })).toHaveFocus();
    expect(screen.getByText('1 of 9 steps done')).toBeInTheDocument();
  });

  it('does not mark a step whose activity is still open', async () => {
    const { follow } = await openStep('build', 'Build a car');
    await follow('Next: Predict');
    expect(screen.getByText('0 of 9 steps done')).toBeInTheDocument();
  });

  it('returns to the step that was open last', async () => {
    useCarSession.getState().visit('code');
    const { router } = await renderApp(LESSON);
    expect(router.state.location.pathname).toBe(`${LESSON}/code`);
  });

  it('says so when the browser does not save the progress', async () => {
    const { user } = await openStep('build');
    expect(screen.queryByText(/does not let the page store anything/)).not.toBeInTheDocument();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    await user.click(button('Build a car'));
    expect(screen.getByText(/does not let the page store anything/)).toHaveRole('status');

    vi.restoreAllMocks();
    await user.click(button('Build a car'));
    expect(screen.queryByText(/does not let the page store anything/)).not.toBeInTheDocument();
  });

  it('starts over only after a confirmation', async () => {
    const { user } = await openStep('build', ...TWO_CARS);
    await user.click(button('Start the lesson over'));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('radio', { name: 'Car A' })).toBeInTheDocument();

    await user.click(button('Start the lesson over'));
    await user.click(button('Clear and start over'));
    expect(caption()).toHaveTextContent('No car has been built yet.');
    expect(screen.getByText('0 of 9 steps done')).toBeInTheDocument();
  });

  it('leads from the last step to the next lesson, and from its first step back', async () => {
    const { follow, router } = await openStep('quiz');
    expect(screen.queryByRole('link', { name: 'To the roadmap' })).not.toBeInTheDocument();
    await follow('Next lesson: Encapsulation');
    expect(router.state.location.pathname).toBe('/en/learn/encapsulation/machines');
    await follow('Previous lesson: Classes and objects');
    // The lesson opens again at the step where the learner stopped.
    expect(router.state.location.pathname).toBe(`${LESSON}/quiz`);
  });

  it('has no lesson before the first one', async () => {
    await openStep('blueprint');
    const steps = screen.getByRole('navigation', { name: 'Lesson steps' });
    expect(
      within(steps)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Next: Build two cars']);
  });

  it('shows a page for steps that do not exist', async () => {
    await renderApp(`${LESSON}/teleport`);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('This page does not exist');
  });
});
