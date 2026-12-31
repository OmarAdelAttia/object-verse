import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import {
  MEMORY_OPENING,
  MemoryEngine,
  NAMES,
  READINGS,
  Timeline,
  memoryCode,
  memoryStatement,
  type MemoryCommand,
  type MemoryName,
  type MemoryStep,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  Sample,
  measure,
} from '../../../content/code-examples/names-and-objects/typescript/sample.ts';
import { getLanguageAdapter } from '../src/index.ts';
import {
  JAVA_TIMEOUT,
  compileJava,
  compileProgram,
  javaProgram,
  removeJava,
  runScenarios,
} from './java.ts';
import * as cs from './csharp.ts';
import { loadJavaScript, runJavaScript } from './javascript.ts';
import { typeCheck } from './type-check.ts';

/**
 * The lesson Names and objects shows the same names and samples in the engine of the memory
 * visualizer and in every language. These tests give all of them the same requests and compare
 * after every step which sample each name leads to and the readings of each sample.
 *
 * In Python they also compare the moment at which a sample goes: the runner holds only weak
 * references, so a sample is gone in the step in which CPython freed it. And they compare which
 * sample the name of `measure` leads to, read from the frame of the running function. In Java and
 * C# they compare that sample too, which the runner sees when `measure` starts. TypeScript and
 * JavaScript offer neither, so there the tests compare names and readings only.
 */
interface Observation {
  readonly changed: boolean;
  readonly names: Readonly<Record<MemoryName, number | null>>;
  readonly measuring: number | null;
  readonly samples: readonly { readonly id: number; readonly readings: readonly number[] }[];
}

const examples = resolve(import.meta.dirname, '../../../content/code-examples/names-and-objects');
/** The class and the function of the lesson, which the JavaScript module has with the same names. */
interface SampleModule {
  readonly Sample: typeof Sample;
  readonly measure: typeof measure;
}
const LANGUAGES = [
  ['TypeScript', (): Promise<SampleModule> => Promise.resolve({ Sample, measure })],
  ['JavaScript', () => loadJavaScript<SampleModule>('names-and-objects', 'sample.js')],
] as const;

const engine = new MemoryEngine();
const replay = (commands: readonly MemoryCommand[]) => Timeline.replay(engine, commands);

const create = (name: MemoryName) => ({ type: 'create', name }) as const;
const alias = (name: MemoryName, sameAs: MemoryName) => ({ type: 'alias', name, sameAs }) as const;
const release = (name: MemoryName) => ({ type: 'release', name }) as const;
const add = (name: MemoryName) => ({ type: 'add', name }) as const;
const call = (name: MemoryName) => ({ type: 'call', name }) as const;
const back = { type: 'return' } as const;

/** The example run of the lesson, and every request that the page never offers. */
const EXAMPLE: readonly MemoryCommand[] = [
  create('today'),
  alias('backup', 'today'),
  add('today'),
  add('backup'),
  create('today'),
  release('backup'),
  call('today'),
  back,
];
const scenarios: readonly (readonly MemoryCommand[])[] = [
  EXAMPLE,
  [
    back,
    add('today'),
    call('backup'),
    release('today'),
    alias('today', 'backup'),
    create('backup'),
    alias('backup', 'backup'),
    alias('today', 'backup'),
    call('backup'),
    create('today'),
    add('today'),
    alias('backup', 'today'),
    back,
    back,
    create('backup'),
    create('backup'),
    alias('today', 'backup'),
    release('backup'),
    release('today'),
  ],
  ...pseudoRandomScenarios(40, 25),
];

const observe = ({ state, outcome }: MemoryStep): Observation => ({
  changed: outcome?.status === 'accepted',
  names: state.names,
  measuring: state.measuring?.sample ?? null,
  samples: state.samples,
});
const expected = scenarios.map((scenario) => replay(scenario).steps.slice(1).map(observe));

/**
 * The names as the Java and C# runners get them (`java/MemoryParityRunner.java`,
 * `csharp/MemoryParityRunner.cs`), with their readings.
 */
const RUNNER_NAMES = [NAMES.map((name) => `${name}:${READINGS[name]}`).join(',')];
/** What a program of the code panel imports: the class, and the function as a static method. */
const JAVA_IMPORTS = ['lab.Sample', 'static lab.Lab.measure'];

/** The Java class of the lesson and the runner of these tests, compiled once for all of them. */
let javaClasses = '';
beforeAll(() => {
  javaClasses = compileJava('names-and-objects', ['lab'], ['MemoryParityRunner.java']);
}, JAVA_TIMEOUT);
afterAll(() => {
  removeJava(javaClasses);
});

/** What a program of the code panel uses in C#: the namespace, and the function of `Lab`. */
const CSHARP_USINGS = ['Laboratory', 'static Laboratory.Lab'];

/** The C# class of the lesson with the runner of these tests, which watches `Measure`. */
let csharpRunner = '';
beforeAll(() => {
  csharpRunner = cs.compileRunner('names-and-objects', [], 'MemoryParityRunner', {
    methods: [getLanguageAdapter('csharp').member('measure')],
  });
}, cs.CSHARP_TIMEOUT);
afterAll(() => {
  if (csharpRunner) cs.removeCSharp(dirname(csharpRunner));
});

describe('the class of the lesson Names and objects behaves like the simulation', () => {
  it('in Python, with the same names, readings and the same step in which a sample goes', () => {
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'memory_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify({
          readings: READINGS,
          scenarios: scenarios.map((scenario) =>
            scenario.map((command) => [
              command.type,
              'name' in command ? command.name : null,
              'sameAs' in command ? command.sameAs : null,
            ]),
          ),
        }),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    // Freeing at once is a property of CPython, which the runner relies on.
    expect(JSON.parse(result.stdout)).toEqual({
      implementation: 'cpython',
      observations: expected,
    });
  });

  /**
   * Java does not say when its garbage collector frees an object, so a sample counts as there while
   * a name or `measure` reaches it, as in TypeScript and JavaScript.
   */
  const input = scenarios.map((scenario) =>
    scenario.map((command) =>
      [
        command.type,
        ...('name' in command ? [command.name] : []),
        ...('sameAs' in command ? [command.sameAs] : []),
      ].join('\t'),
    ),
  );

  it(
    'in Java, with the same names, readings and the sample that measure received',
    () => {
      expect(runScenarios(javaClasses, 'MemoryParityRunner', input, RUNNER_NAMES)).toEqual(
        expected.map((steps) => steps.map(runnerLine)),
      );
    },
    JAVA_TIMEOUT,
  );

  /**
   * .NET does not say either when its garbage collector frees an object, so here too a sample
   * counts as there while a name or `Measure` reaches it.
   */
  it(
    'in C#, with the same names, readings and the sample that Measure received',
    () => {
      expect(cs.runScenarios(csharpRunner, input, RUNNER_NAMES)).toEqual(
        expected.map((steps) => steps.map(runnerLine)),
      );
    },
    cs.CSHARP_TIMEOUT,
  );

  it.each(LANGUAGES)(
    'in %s, with the same names and readings after every step',
    async (_, load) => {
      const withoutFrames = expected.map((steps) =>
        steps.map(({ measuring: _measuring, ...rest }) => rest),
      );
      expect(scenarios.map(runClasses(await load()))).toEqual(withoutFrames);
    },
  );

  it('with scenarios that reach every outcome, also those that the page never offers', () => {
    const events = new Set(
      scenarios.flatMap((scenario) =>
        replay(scenario)
          .steps.slice(1)
          .map(({ outcome }) =>
            outcome?.status === 'refused'
              ? `${outcome.type} ${outcome.reason}`
              : `${outcome?.type ?? ''}${outcome && 'released' in outcome && outcome.released.length > 0 ? ' released' : ''}`,
          ),
      ),
    );
    expect([...events].sort()).toEqual([
      'add',
      'add measuring',
      'add no-object',
      'alias',
      'alias measuring',
      'alias released',
      'call',
      'call measuring',
      'call no-object',
      'create',
      'create measuring',
      'create released',
      'release',
      'release measuring',
      'release released',
      'return',
      'return not-measuring',
    ]);
  });
});

/**
 * The code panel writes a line for each step of the page. These tests run the lines of the example
 * run in every language with the class of the lesson.
 */
describe('the program that the code panel shows', () => {
  const steps = replay(EXAMPLE).steps;
  const statements = steps.flatMap((step) => memoryCode(step).statements);
  const last = steps.at(-1)?.state;

  it('runs in Python and ends with the readings of the engine', () => {
    const python = getLanguageAdapter('python');
    const source = [
      'from sample import Sample, measure',
      ...statements.map((statement) => python.write(statement)),
      'print(today.readings, backup is None)',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd()).toBe('[7] True');
    expect(last?.samples).toEqual([{ id: 2, readings: [7] }]);
    expect(last?.names).toEqual({ today: 2, backup: null });
  });

  it('runs in JavaScript and ends with the same readings', () => {
    const javascript = getLanguageAdapter('javascript');
    const source = [
      'import { Sample, measure } from "./sample.js";',
      ...statements.map((statement) => javascript.write(statement)),
      'console.log(JSON.stringify(today.readings), backup === null);',
    ].join('\n');
    const result = runJavaScript('names-and-objects', source);
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd()).toBe('[7] true');
  });

  it('passes the TypeScript compiler and ends with the same readings', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = statements.map((statement) => typescript.write(statement));
    const imports = 'import { Sample, measure } from "./sample.ts";';
    expect(typeCheck([imports, ...lines].join('\n'), resolve(examples, 'typescript'))).toEqual([]);

    const { outputText } = ts.transpileModule(
      [...lines, 'console.log(today.readings, backup === null);'].join('\n'),
      { compilerOptions: { target: ts.ScriptTarget.ES2023 } },
    );
    const printed: unknown[][] = [];
    runInNewContext(outputText, {
      Sample,
      measure,
      console: { log: (...values: unknown[]) => printed.push(values) },
    });
    expect(printed).toEqual([[[7], true]]);
  });

  it(
    'passes the Java compiler and ends with the same readings',
    () => {
      const java = getLanguageAdapter('java');
      const lines = [
        ...statements.map((statement) => java.write(statement)),
        'IO.println(today.readings + " " + (backup == null));',
      ];
      const result = compileProgram(javaClasses, javaProgram(JAVA_IMPORTS, lines)).run();
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd()).toBe('[7] true');
    },
    JAVA_TIMEOUT,
  );

  /** C# writes a truth value with a capital letter, and a list only as its type, so it joins it. */
  it(
    'passes the C# compiler and ends with the same readings',
    () => {
      const csharp = getLanguageAdapter('csharp');
      const lines = cs.csharpProgram(CSHARP_USINGS, [
        ...statements.map((statement) => csharp.write(statement)),
        'Console.WriteLine($"[{string.Join(", ", today.Readings)}] {backup == null}");',
      ]);
      const program = cs.compileProgram('names-and-objects', lines);
      const result = program.run();
      cs.removeCSharp(program.folder);
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd()).toBe('[7] True');
    },
    cs.CSHARP_TIMEOUT,
  );
});

/**
 * In _Developer_, the caption of a request through a name that leads to no sample says what each
 * language does with that line. These tests write the line as its button does, after the opening of
 * the code panel, and ask Python, JavaScript and the compiler of TypeScript.
 */
describe('a request through a name that leads to no sample', () => {
  const refused = [add('today'), call('backup')] as const;
  const lineOf = (adapter: ReturnType<typeof getLanguageAdapter>, command: MemoryCommand) => {
    const statement = memoryStatement(command);
    if (!statement) throw new Error(`no statement for ${command.type}`);
    return adapter.write(statement);
  };

  it.each(refused)('is refused by the engine: $type', (command) => {
    expect(replay([command]).steps[1]?.outcome).toMatchObject({
      status: 'refused',
      reason: 'no-object',
    });
  });

  it.each(refused)('stops Python with an AttributeError: $type', (command) => {
    const python = getLanguageAdapter('python');
    const source = [
      'from sample import Sample, measure',
      ...MEMORY_OPENING.map((statement) => python.write(statement)),
      lineOf(python, command),
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.status).toBe(1);
    expect(result.stderr.trimEnd().split('\n').at(-1)).toBe(
      "AttributeError: 'NoneType' object has no attribute 'add'",
    );
  });

  it.each(refused)('stops JavaScript with a TypeError: $type', (command) => {
    const javascript = getLanguageAdapter('javascript');
    const source = [
      'import { Sample, measure } from "./sample.js";',
      ...MEMORY_OPENING.map((statement) => javascript.write(statement)),
      lineOf(javascript, command),
    ].join('\n');
    const result = runJavaScript('names-and-objects', source);
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/^TypeError: Cannot read properties of null \(reading 'add'\)$/m);
  });

  /**
   * The compiler of Java does not know that the name leads to no sample, so the program runs and
   * stops at that line, or in `measure`, which calls `add` on its parameter.
   */
  it.each(refused)(
    'stops Java with a NullPointerException: $type',
    (command) => {
      const java = getLanguageAdapter('java');
      const lines = javaProgram(JAVA_IMPORTS, [
        ...MEMORY_OPENING.map((statement) => java.write(statement)),
        lineOf(java, command),
      ]);
      const result = compileProgram(javaClasses, lines).run();
      expect(result.status).toBe(1);
      expect(result.stdout).toBe('');
      expect(result.stderr).toMatch(
        /^Exception in thread "main" java\.lang\.NullPointerException:/,
      );
    },
    JAVA_TIMEOUT,
  );

  /**
   * The compiler of C# warns that the name may lead to no sample: CS8602 at a call through it, and
   * CS8604 when it hands the name to `Measure`. The lessons treat every warning as an error (ADR
   * 0028). A project that only warns runs the program, which stops with a NullReferenceException at
   * that line, or in `Measure`. .NET then ends the process with a signal, so it has no exit code.
   * The other name, which this short program never uses, adds the warning CS0219 at its line.
   */
  it.each([
    [refused[0], 'CS8602', 'Program.<Main>$'],
    [refused[1], 'CS8604', 'Laboratory.Lab.Measure'],
  ] as const)(
    'is a warning of the C# compiler, and then a NullReferenceException: %o',
    (command, code, where) => {
      const csharp = getLanguageAdapter('csharp');
      const lines = cs.csharpProgram(CSHARP_USINGS, [
        ...MEMORY_OPENING.map((statement) => csharp.write(statement)),
        lineOf(csharp, command),
      ]);
      const atLine = (diagnostics: readonly cs.CSharpDiagnostic[], isLast: boolean) =>
        diagnostics
          .filter(({ line }) => (line === lines.length) === isLast)
          .map((diagnostic) => diagnostic.code);
      const strict = cs.compileProgram('names-and-objects', lines);
      cs.removeCSharp(strict.folder);
      expect(atLine(strict.errors, true)).toEqual([code]);
      expect(atLine(strict.errors, false)).toEqual(['CS0219']);

      const lenient = cs.compileProgram('names-and-objects', lines, { strict: false });
      expect(lenient.errors).toEqual([]);
      expect(atLine(lenient.warnings, true)).toEqual([code]);
      const result = lenient.run();
      cs.removeCSharp(lenient.folder);
      expect(result.status, 'the program does not end normally').not.toBe(0);
      expect(result.stdout).toBe('');
      expect(result.stderr).toMatch(/^Unhandled exception\. System\.NullReferenceException:/);
      expect(result.stderr.split('\n')[1]).toContain(`at ${where}(`);
    },
    cs.CSHARP_TIMEOUT,
  );

  // TS18047: the name is possibly `null`. TS2345: `null` is no `Sample` for the parameter.
  it.each([
    [refused[0], 18047],
    [refused[1], 2345],
  ] as const)('does not pass the TypeScript compiler: %o', (command, code) => {
    const typescript = getLanguageAdapter('typescript');
    const lines = [
      'import { Sample, measure } from "./sample.ts";',
      ...MEMORY_OPENING.map((statement) => typescript.write(statement)),
      lineOf(typescript, command),
    ];
    expect(typeCheck(lines.join('\n'), resolve(examples, 'typescript'))).toEqual([
      { line: lines.length - 1, code },
    ]);
  });
});

/**
 * An observation as the Java and C# runners write it: whether it changed something, the sample of
 * each name, the sample that `measure` received, and each sample with its readings, between tabs.
 */
function runnerLine({ changed, names, measuring, samples }: Observation): string {
  return [
    changed,
    ...NAMES.map((name) => names[name] ?? 'null'),
    measuring ?? 'null',
    samples.map(({ id, readings }) => `${id}:${readings.join(',')}`).join(' '),
  ].join('\t');
}

/**
 * Runs a scenario with the class of TypeScript or of JavaScript, following the same rules as the
 * Python runner. A sample counts as there while a name leads to it, because JavaScript does not say
 * when it frees an object.
 */
function runClasses({ Sample: SampleClass, measure: measureSample }: SampleModule) {
  return (scenario: readonly MemoryCommand[]): Omit<Observation, 'measuring'>[] => {
    const names: Record<MemoryName, Sample | null> = { today: null, backup: null };
    const made: Sample[] = [];
    let inside: Sample | null = null;
    const numberOf = (sample: Sample | null) => (sample ? made.indexOf(sample) + 1 : null);
    return scenario.map((command) => {
      let changed = true;
      if (command.type === 'return') {
        changed = inside !== null;
        inside = null;
      } else if (inside) changed = false;
      else if (command.type === 'create') {
        const sample = new SampleClass();
        names[command.name] = sample;
        made.push(sample);
      } else if (command.type === 'alias') names[command.name] = names[command.sameAs];
      else if (command.type === 'release') names[command.name] = null;
      else {
        const sample = names[command.name];
        if (!sample) changed = false;
        else if (command.type === 'add') sample.add(READINGS[command.name]);
        else {
          measureSample(sample);
          inside = sample;
        }
      }
      const reached = new Set([...NAMES.map((name) => names[name]), inside]);
      return {
        changed,
        names: { today: numberOf(names.today), backup: numberOf(names.backup) },
        samples: made
          .filter((sample) => reached.has(sample))
          .map((sample) => ({ id: numberOf(sample) ?? 0, readings: [...sample.readings] })),
      };
    });
  };
}

function pseudoRandomScenarios(count: number, length: number): MemoryCommand[][] {
  let seed = 47;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  const command = (): MemoryCommand => {
    const name = pick(NAMES);
    switch (
      pick(['create', 'alias', 'release', 'add', 'add', 'call', 'return', 'return'] as const)
    ) {
      case 'create':
        return create(name);
      case 'alias':
        return alias(name, pick(NAMES));
      case 'release':
        return release(name);
      case 'add':
        return add(name);
      case 'call':
        return call(name);
      case 'return':
        return back;
    }
  };
  return Array.from({ length: count }, () => Array.from({ length }, command));
}
