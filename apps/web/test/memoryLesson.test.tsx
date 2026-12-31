import type { ProgrammingLanguageId } from '@objectverse/language-adapters';
import {
  MemoryEngine,
  Timeline,
  type MemoryCommand,
  type MemoryName,
} from '@objectverse/simulation-engine';
import { renderHook, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useDocuments } from '@/features/lessons/names-and-objects/documents.ts';
import {
  memorySimulation,
  tasksAchievedBy,
  useMemorySession,
} from '@/features/lessons/names-and-objects/session.ts';
import { useMemoryNarration } from '@/features/lessons/names-and-objects/useMemoryNarration.ts';
import { createI18n, loadDictionary } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/names-and-objects';

const create = (name: MemoryName) => ({ type: 'create', name }) as const;
const alias = (name: MemoryName, sameAs: MemoryName) => ({ type: 'alias', name, sameAs }) as const;
const release = (name: MemoryName) => ({ type: 'release', name }) as const;
const add = (name: MemoryName) => ({ type: 'add', name }) as const;
const call = (name: MemoryName) => ({ type: 'call', name }) as const;
const back = { type: 'return' } as const;
const replay = (...commands: MemoryCommand[]) => Timeline.replay(new MemoryEngine(), commands);

const workbench = () => screen.getByRole('region', { name: 'Research laboratory' });
const caption = () => within(workbench()).getByRole('status');
/** A part of the picture, such as a board, or the buttons of a label. */
const group = (name: string) => within(workbench()).getByRole('group', { name });
/** What each label of a board says, in the order of the board. */
const labelsOn = (board: string) =>
  within(group(board))
    .getAllByRole('listitem')
    .map((label) => label.textContent);
const nameOf = (element: HTMLElement) =>
  document.getElementById(element.getAttribute('aria-labelledby') ?? '')?.textContent;
/** The jars of the shelf with their readings. A jar on its way out is hidden from this view. */
const shelf = (name = 'The shelf') =>
  within(group(name))
    .queryAllByRole('group')
    .map((jar) => [
      nameOf(jar),
      ...within(jar)
        .queryAllByRole('listitem')
        .map((reading) => reading.textContent),
    ]);

/** Opens a step of the lesson with movement off, so that every picture shows its end at once. */
async function openStep(step: string, mode: 'realLife' | 'developer' = 'realLife') {
  usePreferences.setState({ motion: 'off', mode });
  const app = await renderApp(`${LESSON}/${step}`);
  /** Presses buttons, each written as `label>button` for the buttons of a label. */
  const press = async (...presses: string[]) => {
    for (const each of presses) {
      const [label = '', name] = each.split('>');
      await app.user.click(
        name === undefined
          ? screen.getByRole('button', { name: label })
          : within(group(label)).getByRole('button', { name }),
      );
    }
  };
  return { ...app, press };
}

describe('the research laboratory', () => {
  it('opens with an empty shelf and two labels that point to no jar', async () => {
    await openStep('labels');
    expect(caption()).toHaveTextContent(
      'The shelf is empty. Today and Backup hang on the board and point to no jar yet.',
    );
    expect(labelsOn('Board of the lab')).toEqual([
      'Today points to no jar',
      'Backup points to no jar',
    ]);
    expect(shelf()).toEqual([]);
    expect(group('The shelf')).toHaveTextContent('No sample yet');
  });

  it('hangs a second label on the same jar, and both labels show a reading added through one', async () => {
    const { press } = await openStep('labels');
    await press('Today>New sample');
    expect(caption()).toHaveTextContent('A new sample stands in jar 1, and Today points to it.');
    await press('Backup>Same jar as Today');
    expect(caption()).toHaveTextContent(
      'Backup now points to jar 1, the same jar as Today. No jar was added.',
    );
    expect(labelsOn('Board of the lab')).toEqual([
      'Today points to Jar 1',
      'Backup points to Jar 1',
    ]);
    expect(shelf()).toEqual([['Jar 1']]);
    await press('Today>Add a reading');
    expect(caption()).toHaveTextContent(
      'Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too.',
    );
    expect(shelf()).toEqual([['Jar 1', '12']]);
    expect(useMemorySession.getState().progress.tasks).toEqual(
      expect.arrayContaining(['new-sample', 'second-label']),
    );
  });

  it('moves a label to a new jar, and clears the jar that no label points to any more', async () => {
    const { press } = await openStep('move');
    await press('Today>New sample', 'Today>Add a reading', 'Today>New sample');
    expect(caption()).toHaveTextContent(
      'Today now points to a new sample in jar 2. Jar 1 did not move. No label points to jar 1 any more, so nobody can find it again. It is cleared from the shelf.',
    );
    expect(shelf()).toEqual([['Jar 2']]);
    expect(useMemorySession.getState().progress.tasks).toEqual(
      expect.arrayContaining(['add-reading', 'move-label']),
    );
  });

  it('unhooks a label, and refuses a reading through a label without a jar', async () => {
    const { press } = await openStep('experiment');
    await press('Today>Add a reading');
    expect(caption()).toHaveTextContent(
      'Today points to no jar, so there is no sample to work with. Nothing changed.',
    );
    await press('Today>New sample', 'Backup>Same jar as Today', 'Backup>Unhook');
    expect(caption()).toHaveTextContent(
      'Backup is unhooked and points to no jar now. Jar 1 stays on the shelf, because Today still points to it.',
    );
    expect(labelsOn('Board of the lab')).toEqual([
      'Today points to Jar 1',
      'Backup points to no jar',
    ]);
    expect(useMemorySession.getState().progress.tasks).toContain('drop-label');
  });

  it('measures on a board of its own, and lets the lab wait until the measurement is finished', async () => {
    const { press, user } = await openStep('experiment');
    await press('Today>New sample');
    const measure = within(group('Today')).getByRole('button', { name: 'Measure it' });
    await user.click(measure);
    expect(caption()).toHaveTextContent(
      'The measurement started with a board of its own. Its label Sample points to jar 1, the jar of Today, and the reading 7 went into it.',
    );
    expect(labelsOn('Board of the measurement')).toEqual(['Sample points to Jar 1']);
    expect(group('Board of the lab')).toHaveTextContent('Waits for the measurement');
    // The button that started the measurement finishes it, in the same place and with the focus.
    expect(measure).toHaveAccessibleName('Finish the measurement');
    expect(measure).toHaveFocus();
    await press('Backup>New sample');
    expect(caption()).toHaveTextContent(
      'The lab waits until the measurement is finished. Nothing changed.',
    );
    await user.click(measure);
    expect(caption()).toHaveTextContent(
      'The measurement is finished, and its board went with the label Sample. Jar 1 keeps the reading, because Today still points to it.',
    );
    expect(
      within(workbench()).queryByRole('group', { name: 'Board of the measurement' }),
    ).toBeNull();
    expect(group('Board of the lab')).not.toHaveTextContent('Waits for the measurement');
    expect(shelf()).toEqual([['Jar 1', '7']]);
    expect(useMemorySession.getState().progress.tasks).toContain('measure');
  });

  it('lists the labels of every board and the readings of every sample in the state', async () => {
    const { press } = await openStep('experiment');
    await press(
      'Today>New sample',
      'Backup>Same jar as Today',
      'Today>Add a reading',
      'Today>New sample',
      'Today>Measure it',
    );
    const names = screen.getByRole('table', { name: 'The labels at this step' });
    const rows = within(names)
      .getAllByRole('row')
      .slice(1)
      .map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ['The measurement', 'Sample', 'Jar 2 (changed)'],
      ['The lab', 'Today', 'Jar 2'],
      ['The lab', 'Backup', 'Jar 1'],
    ]);
    const readings = within(screen.getByRole('row', { name: /^Readings/ }))
      .getAllByRole('cell')
      .map((cell) => cell.textContent);
    expect(readings).toEqual(['12', '7 (changed)']);
  });

  // C# spells methods and properties with a capital letter: `Add`, `Measure` and `Readings`.
  it.each([
    ['python', 'today = Sample()', 'None', 'Python would stop with an AttributeError.', 'add'],
    ['typescript', 'today = new Sample()', 'null', 'TypeScript would not compile the line.', 'add'],
    [
      'javascript',
      'today = new Sample()',
      'null',
      'JavaScript would stop with a TypeError.',
      'add',
    ],
    ['java', 'today = new Sample()', 'null', 'Java would stop with a NullPointerException.', 'add'],
    [
      'csharp',
      'today = new Sample()',
      'null',
      'The C# compiler would warn about the line, and the program would stop with a NullReferenceException.',
      'Add',
    ],
  ] as const)(
    'writes the requests, the names and the objects as %s writes them in Developer',
    async (programmingLanguage, make, nothing, refusal, add) => {
      const [measure, readings] = add === 'Add' ? ['Measure', 'Readings'] : ['measure', 'readings'];
      usePreferences.setState({ programmingLanguage });
      const { press } = await openStep('experiment', 'developer');
      expect(caption()).toHaveTextContent(
        `today and backup refer to ${nothing}. There is no Sample object yet.`,
      );
      await press(`today>today.${add}(12)`);
      expect(caption()).toHaveTextContent(
        `today refers to ${nothing}, so there is no Sample to work with. ${refusal} Nothing changed.`,
      );
      await press(`today>${make}`, 'backup>backup = today', `today>${measure}(today)`);
      expect(labelsOn(`Frame of ${measure}`)).toEqual(['sample points to object #1']);
      expect(labelsOn('Frame of the program')).toEqual([
        'today points to object #1',
        'backup points to object #1',
      ]);
      expect(group('Frame of the program')).toHaveTextContent(`Waits until ${measure} returns`);
      expect(shelf('Heap')).toEqual([['object #1 Sample']]);
      expect(group('object #1 Sample')).toHaveTextContent(`${readings}: [7]`);
      await press(`today>Return from ${measure}`);
      expect(caption()).toHaveTextContent(
        `${measure} returned, and its frame went with the name sample. Object #1 keeps the reading, because today and backup still refer to it.`,
      );
    },
  );

  it.each([
    ['python', 'today = Sample()', 'None', 'measure', 'readings'],
    ['typescript', 'today = new Sample()', 'null', 'measure', 'readings'],
    ['javascript', 'today = new Sample()', 'null', 'measure', 'readings'],
    ['java', 'today = new Sample()', 'null', 'measure', 'readings'],
    ['csharp', 'today = new Sample()', 'null', 'Measure', 'Readings'],
  ] as const)(
    'lists the frames, the names and the objects in the state as %s writes them in Developer',
    async (programmingLanguage, make, nothing, measure, readings) => {
      usePreferences.setState({ programmingLanguage });
      const { press, user } = await openStep('experiment', 'developer');
      await press(`today>${make}`, `today>${measure}(today)`);
      await user.click(screen.getByRole('tab', { name: 'State' }));
      const names = screen.getByRole('table', { name: 'The names at this step' });
      const rows = within(names)
        .getAllByRole('row')
        .map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent));
      expect(rows).toEqual([
        ['Frame', 'Name', 'Points to'],
        [measure, 'sample', 'object #1 (changed)'],
        ['program', 'today', 'object #1'],
        ['program', 'backup', nothing],
      ]);
      for (const code of [measure, 'sample', 'today', nothing]) {
        expect(within(names).getAllByText(code)[0]?.tagName).toBe('CODE');
      }
      const values = within(screen.getByRole('row', { name: new RegExp(`^${readings}`) }))
        .getAllByRole('cell')
        .map((cell) => cell.textContent);
      expect(values).toEqual(['[7] (changed)']);
    },
  );
});

describe('the prediction of the laboratory', () => {
  const { prediction } = memorySimulation;
  const NEW_TODAY = create('today');
  const BACKUP_IS_TODAY = alias('backup', 'today');

  it('hangs both labels on one jar before the reading is added through Today', async () => {
    const { press, user } = await openStep('predict');
    // A learner who starts here gets the setup of the prediction: one jar under both labels.
    expect(labelsOn('Board of the lab')).toEqual([
      'Today points to Jar 1',
      'Backup points to Jar 1',
    ]);
    await user.click(
      screen.getByRole('radio', { name: 'The reading 12, because both labels point to one jar' }),
    );
    await press('Add the reading through Today');
    expect(caption()).toHaveTextContent(
      'Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too.',
    );
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveTextContent(
      'You were right.',
    );
  });

  it.each<[string, MemoryCommand[], MemoryCommand[]]>([
    ['an empty shelf', [], [NEW_TODAY, BACKUP_IS_TODAY]],
    ['a sample under Backup only', [create('backup')], [NEW_TODAY, BACKUP_IS_TODAY]],
    ['a sample under Today only', [create('today')], [BACKUP_IS_TODAY]],
    ['two samples', [create('today'), create('backup')], [BACKUP_IS_TODAY]],
    ['a running measurement', [create('today'), call('today')], [back, BACKUP_IS_TODAY]],
    ['one sample under both labels', [create('backup'), alias('today', 'backup')], []],
  ])('keeps the work of a learner with %s and adds only what is missing', (_, done, missing) => {
    const state = replay(...done).current.state;
    const prepare = prediction.prepare ?? (() => []);
    expect(prepare(state)).toEqual(missing);
    expect(prediction.isReady(replay(...done, ...missing).current.state)).toBe(true);
  });

  it('is not ready while a measurement runs, even with one sample under both labels', () => {
    const measuring = replay(NEW_TODAY, BACKUP_IS_TODAY, call('today')).current.state;
    expect(prediction.isReady(measuring)).toBe(false);
  });
});

describe('the documents of the transfer step', () => {
  const part = (title: string) =>
    screen.getByRole('heading', { level: 2, name: title }).parentElement!;
  const sentence = (section: HTMLElement, text: string) =>
    expect(within(section).getByText(text)).toHaveAttribute('role', 'status');

  it('starts over with the lesson, with the mistake and without a copy', async () => {
    const { user, startOver } = await openStep('transfer');
    await user.click(screen.getByRole('button', { name: 'Correct the spelling through the link' }));
    await user.click(screen.getByRole('button', { name: 'Make a copy and change it' }));
    await startOver();
    sentence(
      part('A link to the document'),
      'Your link leads to the shared document. Its text has a spelling mistake.',
    );
    sentence(
      part('A copy of the document'),
      'Your link leads to the shared document. You have no copy of your own yet.',
    );
    expect(within(part('A copy of the document')).getByText('Helo')).toBeInTheDocument();
  });

  it('corrects the shared document through the link, and keeps the copy apart', async () => {
    const { user } = await openStep('transfer');
    const link = part('A link to the document');
    const copy = part('A copy of the document');
    sentence(link, 'Your link leads to the shared document. Its text has a spelling mistake.');
    sentence(copy, 'Your link leads to the shared document. You have no copy of your own yet.');
    expect(within(copy).getByText('Helo')).toBeInTheDocument();

    const correct = within(link).getByRole('button', {
      name: 'Correct the spelling through the link',
    });
    await user.click(correct);
    // The button stays, so the focus stays with it while the sentence tells what changed.
    expect(correct).toHaveFocus();
    sentence(
      link,
      'You corrected the shared document itself through the link, so your colleague sees the correction too.',
    );
    // The second part shows the same document, and its sentence stays as it was.
    expect(within(copy).getByText('Hello')).toBeInTheDocument();
    sentence(copy, 'Your link leads to the shared document. You have no copy of your own yet.');

    await user.click(within(copy).getByRole('button', { name: 'Make a copy and change it' }));
    sentence(
      copy,
      'Your copy is a document of its own. Its change did not reach the shared document.',
    );
    for (const section of [link, copy]) {
      expect(within(section).getByText('Your copy')).toBeInTheDocument();
      expect(within(section).getByText('Hi')).toBeInTheDocument();
      expect(within(section).getByText('Hello')).toBeInTheDocument();
    }
  });

  it('finds the correction and the copy when the learner comes back', async () => {
    useDocuments.setState({ isCorrected: true, hasCopy: true });
    await openStep('transfer');
    sentence(
      part('A link to the document'),
      'Your link leads to the shared document, which you corrected through it already.',
    );
    sentence(
      part('A copy of the document'),
      'You made a copy of your own and changed it already. The shared document kept its text.',
    );
  });

  // The documents are named as the language declares them: Java writes the type before the name.
  it.each<[ProgrammingLanguageId, string, string, string, string, string]>([
    [
      'python',
      'link.text = "Hello"',
      'own = Document(shared.text)',
      'own.text = "Hi"',
      'shared: Document',
      'own: Document',
    ],
    [
      'typescript',
      'link.text = "Hello";',
      'const own = new Document(shared.text);',
      'own.text = "Hi";',
      'shared: Document',
      'own: Document',
    ],
    [
      'javascript',
      'link.text = "Hello";',
      'const own = new Document(shared.text);',
      'own.text = "Hi";',
      'shared: Document',
      'own: Document',
    ],
    [
      'java',
      'link.text = "Hello";',
      'Document own = new Document(shared.text);',
      'own.text = "Hi";',
      'Document shared',
      'Document own',
    ],
    // C# writes `var` where the new object shows the type, and the property `Text`.
    [
      'csharp',
      'link.Text = "Hello";',
      'var own = new Document(shared.Text);',
      'own.Text = "Hi";',
      'Document shared',
      'Document own',
    ],
  ])(
    'shows the lines of the program in %s in Developer',
    async (programmingLanguage, correct, copy, change, shared, own) => {
      usePreferences.setState({ programmingLanguage });
      const { press } = await openStep('transfer', 'developer');
      // Both parts show the same shared document.
      expect(screen.getAllByText(shared)).toHaveLength(2);
      await press(correct.replace(/;$/, ''), copy.replace(/;$/, ''));
      // A line of the program is a code element whose words are coloured one by one.
      const lines = screen
        .getAllByText((_, element) => element?.tagName === 'CODE')
        .map((element) => element.textContent);
      expect(lines).toEqual(expect.arrayContaining([correct, copy, change]));
      expect(screen.getAllByText(own)).toHaveLength(2);
    },
  );
});

describe('the tasks of the laboratory', () => {
  const tasksOf = (...commands: MemoryCommand[]) =>
    replay(...commands).steps.flatMap(tasksAchievedBy);

  it('count what the steps ask for', () => {
    expect(
      tasksOf(
        create('today'),
        alias('backup', 'today'),
        add('today'),
        create('today'),
        release('backup'),
        call('today'),
        back,
      ),
    ).toEqual([
      'new-sample',
      'second-label',
      'add-reading',
      'new-sample',
      'move-label',
      'drop-label',
      'measure',
    ]);
  });

  it('do not count requests that change nothing', () => {
    expect(
      tasksOf(release('today'), alias('backup', 'today'), add('today'), call('today'), back),
    ).toEqual([]);
    expect(tasksOf(create('today'), alias('backup', 'today'), alias('backup', 'today'))).toEqual([
      'new-sample',
      'second-label',
    ]);
  });
});

describe('the sentences of the laboratory', () => {
  const recorded = replay(
    release('today'),
    add('today'),
    back,
    create('today'),
    alias('backup', 'today'),
    alias('backup', 'today'),
    add('today'),
    add('backup'),
    create('today'),
    release('backup'),
    alias('backup', 'today'),
    call('today'),
    create('backup'),
    back,
    release('backup'),
    call('today'),
    back,
    release('today'),
    release('today'),
    alias('backup', 'today'),
    call('backup'),
  ).steps;

  async function narratorIn(
    locale: 'en' | 'ar',
    mode: 'realLife' | 'developer',
    programmingLanguage: ProgrammingLanguageId = 'python',
  ) {
    usePreferences.setState({ mode, programmingLanguage });
    const i18n = await createI18n();
    await loadDictionary(i18n, locale, 'names-and-objects');
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[`/${locale}`]}>
          <Routes>
            <Route path="/:locale" element={children} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    );
    const narrate = renderHook(() => useMemoryNarration(), { wrapper }).result.current;
    return recorded.map((step) => narrate(step).join(' '));
  }

  it('tells every step in English with labels and jars', async () => {
    expect(await narratorIn('en', 'realLife')).toEqual([
      'The shelf is empty. Today and Backup hang on the board and point to no jar yet.',
      'Today points to no jar already. Nothing changed.',
      'Today points to no jar, so there is no sample to work with. Nothing changed.',
      'No measurement is running. Nothing changed.',
      'A new sample stands in jar 1, and Today points to it.',
      'Backup now points to jar 1, the same jar as Today. No jar was added.',
      'Backup points to jar 1 already. Nothing changed.',
      'Through Today, jar 1 got the reading 12. Backup points to the same jar and shows the reading too.',
      'Through Backup, jar 1 got the reading 9. Today points to the same jar and shows the reading too.',
      'Today now points to a new sample in jar 2. Jar 1 did not move. Jar 1 stays on the shelf, because Backup still points to it.',
      'Backup is unhooked and points to no jar now. No label points to jar 1 any more, so nobody can find it again. It is cleared from the shelf.',
      'Backup now points to jar 2, the same jar as Today. No jar was added.',
      'The measurement started with a board of its own. Its label Sample points to jar 2, the jar of Today, and the reading 7 went into it.',
      'The lab waits until the measurement is finished. Nothing changed.',
      'The measurement is finished, and its board went with the label Sample. Jar 2 keeps the reading, because Today and Backup still point to it.',
      'Backup is unhooked and points to no jar now. Jar 2 stays on the shelf, because Today still points to it.',
      'The measurement started with a board of its own. Its label Sample points to jar 2, the jar of Today, and the reading 7 went into it.',
      'The measurement is finished, and its board went with the label Sample. Jar 2 keeps the reading, because Today still points to it.',
      'Today is unhooked and points to no jar now. No label points to jar 2 any more, so nobody can find it again. It is cleared from the shelf.',
      'Today points to no jar already. Nothing changed.',
      'Backup points to no jar already. Nothing changed.',
      'Backup points to no jar, so there is no sample to work with. Nothing changed.',
    ]);
  });

  it('tells the steps with names and objects in Developer, as each language of code has them', async () => {
    const python = await narratorIn('en', 'developer', 'python');
    const typescript = await narratorIn('en', 'developer', 'typescript');
    const javascript = await narratorIn('en', 'developer', 'javascript');
    const java = await narratorIn('en', 'developer', 'java');
    const csharp = await narratorIn('en', 'developer', 'csharp');
    expect(python[2]).toBe(
      'today refers to None, so there is no Sample to work with. Python would stop with an AttributeError. Nothing changed.',
    );
    expect(typescript[2]).toBe(
      'today refers to null, so there is no Sample to work with. TypeScript would not compile the line. Nothing changed.',
    );
    expect(javascript[2]).toBe(
      'today refers to null, so there is no Sample to work with. JavaScript would stop with a TypeError. Nothing changed.',
    );
    expect(java[2]).toBe(
      'today refers to null, so there is no Sample to work with. Java would stop with a NullPointerException. Nothing changed.',
    );
    expect(csharp[2]).toBe(
      'today refers to null, so there is no Sample to work with. The C# compiler would warn about the line, and the program would stop with a NullReferenceException. Nothing changed.',
    );
    // The sign of an object stays a sign, also where the sentence counts names.
    expect(python[9]).toBe(
      'today refers to the new object #2. Object #1 did not change. Object #1 stays, because backup still refers to it.',
    );
    expect(python[10]).toBe(
      'backup refers to None now. No name refers to object #1 any more. It is unreachable, and the language may free it: CPython does so at once.',
    );
    expect(typescript[10]).toBe(
      'backup refers to null now. No name refers to object #1 any more. It is unreachable, and the language may free it: a JavaScript engine does so when its collector runs.',
    );
    expect(javascript[10]).toBe(typescript[10]);
    expect(java[10]).toBe(
      'backup refers to null now. No name refers to object #1 any more. It is unreachable, and the language may free it: the garbage collector of the Java Virtual Machine does so when it runs.',
    );
    expect(csharp[10]).toBe(
      'backup refers to null now. No name refers to object #1 any more. It is unreachable, and the language may free it: the garbage collector of .NET does so when it runs.',
    );
    expect(python[14]).toBe(
      'measure returned, and its frame went with the name sample. Object #2 keeps the reading, because today and backup still refer to it.',
    );
    // C# spells the function with a capital letter, also where the sentence names it.
    expect(csharp[12]).toMatch(/^Measure runs in a frame of its own\. /);
    expect(csharp[13]).toBe(
      'The program waits in its frame until Measure returns. Nothing changed.',
    );
    expect(csharp[14]).toBe(
      'Measure returned, and its frame went with the name sample. Object #2 keeps the reading, because today and backup still refer to it.',
    );
    expect(python[15]).toBe(
      'backup refers to None now. Object #2 stays, because today still refers to it.',
    );
  });

  it('tells the steps in Arabic, with the dual for two labels', async () => {
    const told = await narratorIn('ar', 'realLife');
    expect(told[7]).toBe(
      'من خلال اليوم حصلت القارورة 1 على القراءة 12. احتياط يشير إلى القارورة نفسها، فيُظهر القراءة أيضًا.',
    );
    expect(told[10]).toBe(
      'فُصل احتياط، ولم يعد يشير إلى أي قارورة. لم تعد أي بطاقة تشير إلى القارورة 1، فلن يجدها أحد بعد ذلك. فتُرفع عن الرفّ.',
    );
    expect(told[14]).toBe(
      'انتهى القياس، وذهبت لوحته ومعها البطاقة عيّنة. وتحتفظ القارورة 2 بالقراءة، لأن اليوم واحتياط ما زالا يشيران إليها.',
    );
    expect(told[17]).toBe(
      'انتهى القياس، وذهبت لوحته ومعها البطاقة عيّنة. وتحتفظ القارورة 2 بالقراءة، لأن اليوم ما زال يشير إليها.',
    );
    const developer = await narratorIn('ar', 'developer', 'typescript');
    expect(developer[2]).toBe(
      'today يشير إلى null، فلا يوجد Sample يُعمل عليه. لن يقبل مترجم TypeScript هذا السطر. لم يتغيّر شيء.',
    );
    const javascript = await narratorIn('ar', 'developer', 'javascript');
    expect(javascript[2]).toBe(
      'today يشير إلى null، فلا يوجد Sample يُعمل عليه. ستتوقّف JavaScript بخطأ TypeError. لم يتغيّر شيء.',
    );
    const java = await narratorIn('ar', 'developer', 'java');
    expect(java[2]).toBe(
      'today يشير إلى null، فلا يوجد Sample يُعمل عليه. ستتوقّف Java بخطأ NullPointerException. لم يتغيّر شيء.',
    );
    expect(java[10]).toContain(
      'لا يمكن الوصول إليه، وقد تحرّره اللغة: يفعل جامع المهملات في آلة Java الافتراضية ذلك حين يعمل.',
    );
    const csharp = await narratorIn('ar', 'developer', 'csharp');
    expect(csharp[2]).toBe(
      'today يشير إلى null، فلا يوجد Sample يُعمل عليه. سيحذّر مترجم C#\u200e من هذا السطر، ثم يتوقّف البرنامج بخطأ NullReferenceException. لم يتغيّر شيء.',
    );
    expect(csharp[14]).toMatch(/^عادت Measure، وذهب إطارها ومعه الاسم sample\./);
    expect(developer[9]).toBe(
      'صار today يشير إلى الكائن الجديد رقم 2. ولم يتغيّر الكائن رقم 1. يبقى الكائن رقم 1، لأن backup ما زال يشير إليه.',
    );
  });
});
