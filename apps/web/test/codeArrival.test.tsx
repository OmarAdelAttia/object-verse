import { PROGRAMMING_LANGUAGES, type ProgrammingLanguageId } from '@objectverse/language-adapters';
import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it, vi } from 'vitest';
import manifest from '@content/code-examples/names-and-objects/manifest.json';
import { CodeArrival, CodeArrivalAnnouncer } from '@/features/code/CodeArrival.tsx';
import {
  classFileWith,
  createCodeExamples,
  type CodeFilesLoader,
  type LanguageCode,
} from '@/features/code/createCodeExamples.ts';
import { LanguageSwitch } from '@/features/code/LanguageSwitch.tsx';
import { ShownCodeContext, useCodeToShow, type ShownCode } from '@/features/code/shownCode.ts';
import { LessonLanguageSwitch } from '@/features/learning/LessonLanguageSwitch.tsx';
import { examples as bank } from '@/features/lessons/encapsulation/examples.ts';
import { examples } from '@/features/lessons/names-and-objects/examples.ts';
import { activateLocale, createI18n } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { languageList, renderApp } from './renderApp.tsx';

type Languages = Readonly<Record<ProgrammingLanguageId, CodeFilesLoader>>;

/** The real code of a lesson, fetched on request like in the browser. */
const LANGUAGES: Languages = {
  python: () => import('virtual:code-examples/names-and-objects/python'),
  typescript: () => import('virtual:code-examples/names-and-objects/typescript'),
  javascript: () => import('virtual:code-examples/names-and-objects/javascript'),
  java: () => import('virtual:code-examples/names-and-objects/java'),
  csharp: () => import('virtual:code-examples/names-and-objects/csharp'),
};

/** The same languages, each fetched through `wrap`. */
const eachLanguage = (
  wrap: (language: ProgrammingLanguageId, load: CodeFilesLoader) => CodeFilesLoader,
): Languages => ({
  python: wrap('python', LANGUAGES.python),
  typescript: wrap('typescript', LANGUAGES.typescript),
  javascript: wrap('javascript', LANGUAGES.javascript),
  java: wrap('java', LANGUAGES.java),
  csharp: wrap('csharp', LANGUAGES.csharp),
});

/** Counts which languages were fetched. */
function countedLanguages() {
  const fetched: ProgrammingLanguageId[] = [];
  const languages = eachLanguage((language, load) => () => {
    fetched.push(language);
    return load();
  });
  return { languages, fetched };
}

interface Gate {
  readonly promise: Promise<void>;
  readonly open: () => void;
  readonly fail: () => void;
}

function gate(): Gate {
  let open: () => void = () => undefined;
  let fail: () => void = () => undefined;
  const promise = new Promise<void>((resolve, reject) => {
    open = resolve;
    fail = () => reject(new Error('offline'));
  });
  return { promise, open, fail };
}

/** Code whose languages arrive, or fail to, when a test says so. */
function codeOnRequest() {
  const gates = new Map<ProgrammingLanguageId, Gate>();
  const gateOf = (language: ProgrammingLanguageId): Gate => {
    const known = gates.get(language);
    if (known) return known;
    const created = gate();
    gates.set(language, created);
    return created;
  };
  const languages = eachLanguage((language, load) => async () => {
    await gateOf(language).promise;
    return load();
  });
  return {
    examples: createCodeExamples(manifest, languages),
    arrive: (language: ProgrammingLanguageId) => gateOf(language).open(),
    // The next attempt waits at a new gate.
    fail: (language: ProgrammingLanguageId) => {
      gateOf(language).fail();
      gates.delete(language);
    },
  };
}

describe('the code of a lesson', () => {
  it('fetches the chosen language only, and only once', async () => {
    const { languages, fetched } = countedLanguages();
    const code = createCodeExamples(manifest, languages);
    expect(code.loaded('typescript')).toBeUndefined();
    const [first, second] = await Promise.all([code.load('typescript'), code.load('typescript')]);
    expect(second).toBe(first);
    expect(code.loaded('typescript')).toBe(first);
    expect(fetched).toEqual(['typescript']);
    expect(code.loaded('python')).toBeUndefined();
  });

  it('gives the class with its file name, and each program with what it printed', async () => {
    const code = await createCodeExamples(manifest, LANGUAGES).load('python');
    expect(code.classFiles.map(({ fileName }) => fileName)).toEqual(['sample.py']);
    expect(code.classFiles[0].source.lines).toContain('class Sample:');
    const lab = code.program('lab');
    // Only the region `snippet`, without the import above it.
    expect(lab.source.lines[0]).toBe('today = Sample()');
    expect(lab).toMatchObject({ output: ['[12]', '[] [12]', '[7]'], isRefused: false });
    expect(() => code.program('nothing')).toThrow('Unknown program "nothing"');
  });

  it('gives the classes of Java one file each, in the order of the parts that hold them', async () => {
    const code = await createCodeExamples(manifest, LANGUAGES).load('java');
    expect(code.classFiles.map(({ fileName }) => fileName)).toEqual(['Sample.java', 'Lab.java']);
    expect(classFileWith(code, 'add').fileName).toBe('Sample.java');
    expect(classFileWith(code, 'measure').fileName).toBe('Lab.java');
    // Without a part, or with one that no file holds, the first file stands for the class.
    expect(classFileWith(code, undefined).fileName).toBe('Sample.java');
    expect(classFileWith(code, 'nothing').fileName).toBe('Sample.java');
    // A compact source file of Java runs the statements of its method main.
    expect(code.program('lab').source.lines.slice(0, 2)).toEqual([
      'void main() {',
      '    Sample today = new Sample();',
    ]);
  });

  it('gives what the compiler said for a program that it refuses on purpose', async () => {
    const code = await bank.load('java');
    expect(code.program('write-refused')).toMatchObject({
      output: ['error: balance has private access in BankAccount'],
      isRefused: true,
    });
    expect(code.program('account-rules').isRefused).toBe(false);
    // The same program runs in a language that checks while it runs, and says so.
    expect((await bank.load('python')).program('write-refused').isRefused).toBe(false);
  });

  it('fetches a language again after an attempt that failed', async () => {
    const code = codeOnRequest();
    const attempt = code.examples.load('javascript');
    code.fail('javascript');
    await expect(attempt).rejects.toThrow('offline');
    expect(code.examples.loaded('javascript')).toBeUndefined();
    const again = code.examples.load('javascript');
    code.arrive('javascript');
    expect((await again).classFiles[0].fileName).toBe('sample.js');
  });

  it('is fetched on request in every lesson, one file for each language', () => {
    const lessons = import.meta.glob<string>('../src/features/lessons/*/examples.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    const folderOf = (path: string): string => path.split('/').at(-2) ?? path;
    // Each folder of code belongs to the lesson of the same name.
    const folders = Object.keys(import.meta.glob('../../../content/code-examples/*/manifest.json'));
    expect(Object.keys(lessons).map(folderOf).sort()).toEqual(folders.map(folderOf).sort());

    for (const [path, source] of Object.entries(lessons)) {
      for (const { id } of PROGRAMMING_LANGUAGES) {
        expect
          .soft(source, path)
          .toContain(`${id}: () => import('virtual:code-examples/${folderOf(path)}/${id}')`);
      }
      // An import at the top would put the code of every language into the lesson.
      expect.soft(source, path).not.toMatch(/^import [^;]*'virtual:/m);
    }
  });

  it('refuses a manifest that names no class in a language', async () => {
    // The schema of the content asks for two files or more; the type of the JSON cannot say so.
    const withoutClass = { ...manifest, class: { ...manifest.class, java: [] } };
    await expect(createCodeExamples(withoutClass, LANGUAGES).load('java')).rejects.toThrow(
      'The manifest names no class in java',
    );
  });

  it.each(['python/sample.py', 'python/lab.py'])(
    'refuses a manifest that names a file the build does not have: %s',
    async (file) => {
      const withoutFile: CodeFilesLoader = async () => {
        const { [file]: _missing, ...rest } = (await LANGUAGES.python()).default;
        return { default: rest };
      };
      await expect(
        createCodeExamples(manifest, { ...LANGUAGES, python: withoutFile }).load('python'),
      ).rejects.toThrow(`Missing code example ${file}`);
    },
  );
});

describe('the language that a lesson shows', () => {
  const show = (code: ReturnType<typeof codeOnRequest>, chosen: ProgrammingLanguageId) =>
    renderHook(
      (props: { chosen: ProgrammingLanguageId }) => useCodeToShow(code.examples, props.chosen),
      {
        initialProps: { chosen },
      },
    );

  it('keeps the language before until the code of a new choice has arrived', async () => {
    const code = codeOnRequest();
    code.arrive('python');
    await code.examples.load('python');
    const { result, rerender } = show(code, 'python');
    expect(result.current).toMatchObject({ language: 'python', chosen: 'python', state: 'shown' });

    rerender({ chosen: 'typescript' });
    expect(result.current).toMatchObject({
      language: 'python',
      chosen: 'typescript',
      state: 'loading',
    });
    expect(result.current.code?.classFiles[0].fileName).toBe('sample.py');

    code.arrive('typescript');
    await waitFor(() => expect(result.current.state).toBe('shown'));
    expect(result.current.language).toBe('typescript');
    expect(result.current.code?.classFiles[0].fileName).toBe('sample.ts');

    // A language that has arrived before is shown at once, without a moment of waiting.
    rerender({ chosen: 'python' });
    expect(result.current).toMatchObject({ language: 'python', state: 'shown' });
  });

  it('says that a language did not arrive, and fetches it again on request', async () => {
    const code = codeOnRequest();
    code.arrive('python');
    await code.examples.load('python');
    const { result, rerender } = show(code, 'python');

    rerender({ chosen: 'javascript' });
    act(() => code.fail('javascript'));
    await waitFor(() => expect(result.current.state).toBe('failed'));
    expect(result.current).toMatchObject({ language: 'python', chosen: 'javascript' });

    act(() => result.current.retry());
    expect(result.current.state).toBe('loading');
    code.arrive('javascript');
    await waitFor(() => expect(result.current.state).toBe('shown'));
    expect(result.current.language).toBe('javascript');
  });

  it('forgets a failure when the visitor chooses that language again', async () => {
    const code = codeOnRequest();
    code.arrive('python');
    await code.examples.load('python');
    const { result, rerender } = show(code, 'python');
    rerender({ chosen: 'javascript' });
    act(() => code.fail('javascript'));
    await waitFor(() => expect(result.current.state).toBe('failed'));

    rerender({ chosen: 'python' });
    rerender({ chosen: 'javascript' });
    expect(result.current.state).toBe('loading');
  });

  it('has no code while no language has arrived', async () => {
    const code = codeOnRequest();
    const { result } = show(code, 'python');
    expect(result.current).toMatchObject({ language: 'python', code: undefined, state: 'loading' });
    act(() => code.fail('python'));
    await waitFor(() => expect(result.current.state).toBe('failed'));
    expect(result.current.code).toBeUndefined();
  });
});

describe('what the page says about the chosen language', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  let python: LanguageCode | undefined;
  const pythonCode = async (): Promise<LanguageCode> =>
    (python ??= await createCodeExamples(manifest, LANGUAGES).load('python'));

  async function renderWithCode(shown: ShownCode | null, children: ReactNode) {
    const i18n = await createI18n();
    await activateLocale(i18n, 'en');
    return render(
      <I18nextProvider i18n={i18n}>
        <ShownCodeContext value={shown}>{children}</ShownCodeContext>
      </I18nextProvider>,
    );
  }

  const shownCode = async (overrides: Partial<ShownCode>): Promise<ShownCode> => ({
    language: 'python',
    code: await pythonCode(),
    chosen: 'javascript',
    state: 'failed',
    retry: vi.fn<() => void>(),
    ...overrides,
  });

  it('names the language that did not arrive and the one still shown, and asks again', async () => {
    const shown = await shownCode({});
    await renderWithCode(shown, <LessonLanguageSwitch />);
    expect(
      screen.getByText(
        'The code in JavaScript could not be loaded. The lesson still shows Python.',
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(shown.retry).toHaveBeenCalledOnce();
  });

  it('says that the code is on its way only after a moment, so that it does not flicker', async () => {
    const shown = await shownCode({ state: 'loading' });
    vi.useFakeTimers();
    await renderWithCode(shown, <LessonLanguageSwitch />);
    expect(screen.queryByText(/Loading the code/)).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText('Loading the code in JavaScript…')).toBeInTheDocument();
  });

  it('stands in the place of the code while no language has arrived, and only there', async () => {
    const shown = await shownCode({ code: undefined, chosen: 'python' });
    await renderWithCode(
      shown,
      <>
        <LessonLanguageSwitch />
        <CodeArrival />
      </>,
    );
    expect(screen.getAllByText('The code in Python could not be loaded.')).toHaveLength(1);
  });

  it('tells screen readers once, however many lists the page shows', async () => {
    const shown = await shownCode({});
    await renderWithCode(
      shown,
      <>
        <LessonLanguageSwitch />
        <LessonLanguageSwitch />
        <CodeArrivalAnnouncer />
      </>,
    );
    const [status, ...more] = screen.getAllByRole('status');
    expect(more).toHaveLength(0);
    expect(status).toHaveTextContent(
      'The code in JavaScript could not be loaded. The lesson still shows Python.',
    );
  });

  it('offers every language in a list, also outside of a lesson', async () => {
    await renderWithCode(null, <LanguageSwitch />);
    const list = screen.getByRole('combobox', { name: 'Programming language' });
    expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(['Python', 'TypeScript', 'JavaScript', 'Java', 'C#']);
    await userEvent.selectOptions(list, 'JavaScript');
    expect(usePreferences.getState().programmingLanguage).toBe('javascript');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('a lesson and the code of the chosen language', () => {
  const LESSON = '/en/learn/names-and-objects/code';
  const classCode = () => screen.getByRole('region', { name: /^The class: / });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens with the code of the chosen language, and fetches another one when it is chosen', async () => {
    const load = vi.spyOn(examples, 'load');
    const { user } = await renderApp(LESSON);
    expect(classCode()).toHaveTextContent('class Sample:');
    expect(new Set(load.mock.calls.map(([language]) => language))).toEqual(new Set(['python']));

    await user.selectOptions(languageList(), 'JavaScript');
    await waitFor(() => expect(classCode()).toHaveTextContent('constructor(readings = [])'));
    expect(new Set(load.mock.calls.map(([language]) => language))).toEqual(
      new Set(['python', 'javascript']),
    );
  });

  it('opens even when the code does not arrive, and fetches it again on request', async () => {
    usePreferences.setState({ programmingLanguage: 'typescript' });
    const load = vi.spyOn(examples, 'load').mockRejectedValue(new Error('offline'));
    const { user } = await renderApp(LESSON);
    await waitFor(() =>
      expect(screen.getAllByText('The code in TypeScript could not be loaded.')[0]).toBeVisible(),
    );
    expect(screen.queryByRole('region', { name: /^The class: / })).not.toBeInTheDocument();

    load.mockRestore();
    const [tryAgain] = screen.getAllByRole('button', { name: 'Try again' });
    if (!tryAgain) throw new Error('No button to try again');
    await user.click(tryAgain);
    await waitFor(() => expect(classCode()).toHaveTextContent('readonly readings: number[];'));
    expect(screen.queryByText(/could not be loaded/)).not.toBeInTheDocument();
  });

  it('keeps the sign of C# after its letter in Arabic, in the list and in what the page says', async () => {
    usePreferences.setState({ programmingLanguage: 'csharp' });
    vi.spyOn(examples, 'load').mockRejectedValue(new Error('offline'));
    await renderApp('/ar/learn/names-and-objects/code');
    // Without an isolate the page from right to left would show the sign before the letter: #C.
    await waitFor(() =>
      expect(screen.getAllByText('تعذّر تحميل الشيفرة بلغة \u2066C#\u2069.')[0]).toBeVisible(),
    );
    const [list] = screen.getAllByRole('combobox', { name: 'لغة البرمجة' });
    if (!list) throw new Error('No list of programming languages on the page');
    expect(
      within(list)
        .getAllByRole('option')
        .map((option) => option.textContent),
    ).toEqual(
      ['Python', 'TypeScript', 'JavaScript', 'Java', 'C#'].map((name) => `\u2066${name}\u2069`),
    );
  });
});
