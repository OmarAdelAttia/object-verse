import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  BY_HAND_STEPS,
  COFFEE_OBJECTS,
  COFFEE_OPERATIONS,
  CoffeeEngine,
  MACHINE_STEPS,
  Timeline,
  coffeeCode,
  type CoffeeCommand,
  type CoffeeObject,
  type CoffeeOperation,
  type Statement,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  BeanMachine,
  CapsuleMachine,
} from '../../../content/code-examples/abstraction/typescript/coffee.ts';
import { getLanguageAdapter } from '../src/index.ts';
import * as cs from './csharp.ts';
import {
  JAVA_TIMEOUT,
  announcedError,
  compileJava,
  compileProgram,
  javaProgram,
  removeJava,
  runScenarios,
} from './java.ts';
import { contractOf, loadJavaScript, runJavaScript } from './javascript.ts';
import { typeCheck } from './type-check.ts';

/**
 * The abstraction lesson shows both coffee machines in the engine of the animation and in every
 * language. These tests give all of them the same requests and compare what each answered and how
 * much water each machine keeps. They also compare the steps that ran, in order,
 * because the picture shows them.
 */
interface Observation {
  readonly accepted: boolean;
  /** The steps that were called, the one that failed included. */
  readonly called: readonly string[];
  readonly beans: number;
  readonly capsules: number;
}

const examples = resolve(import.meta.dirname, '../../../content/code-examples/abstraction');

const scenarios: CoffeeCommand[][] = [
  // Both machines run dry, the program by hand works on one of them, and filling starts again.
  [
    request('beans', 'brew'),
    request('capsules', 'brew'),
    request('beans', 'by-hand'),
    request('capsules', 'by-hand'),
    request('beans', 'by-hand'),
    request('beans', 'brew'),
    request('beans', 'by-hand'),
    request('capsules', 'brew'),
    request('capsules', 'brew'),
    request('capsules', 'brew'),
    request('capsules', 'fill'),
    request('capsules', 'fill'),
    request('beans', 'fill'),
    request('beans', 'brew'),
  ],
  ...pseudoRandomScenarios(40, 30),
];

const expected = scenarios.map(runEngine);
const withoutSteps = ({ called: _called, ...rest }: Observation) => rest;

/** The Java classes of the lesson and the runner of these tests, compiled once for all of them. */
let javaClasses = '';
beforeAll(() => {
  javaClasses = compileJava('abstraction', ['coffee', 'Bulbs.java'], ['CoffeeParityRunner.java']);
}, JAVA_TIMEOUT);
afterAll(() => {
  removeJava(javaClasses);
});

/**
 * The C# classes of the lesson, with a report written into the start of every method, the private
 * steps too (`csharp/Instrument.cs`), and the runner of these tests, compiled once for all of them.
 */
let csharpRunner = '';
beforeAll(() => {
  csharpRunner = cs.compileRunner('abstraction', ['Bulbs.cs'], 'CoffeeParityRunner', {
    methods: '*',
  });
}, cs.CSHARP_TIMEOUT);
afterAll(() => {
  cs.removeCSharp(dirname(csharpRunner));
});

describe('the classes of the abstraction lesson behave like the simulation', () => {
  it('in Python, with the same steps in the same order', () => {
    const python = getLanguageAdapter('python');
    const input = {
      by_hand: BY_HAND_STEPS.map((step) => python.identifier(step)),
      scenarios: scenarios.map((scenario) =>
        scenario.map(({ target, type }) => [target, python.identifier(type)]),
      ),
    };
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'coffee_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify(input),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual(expected);
  });

  /**
   * Java watches the private steps too, while they run: the runner loads the classes with a call
   * written into the start of each step (`java/Watch.java`).
   */
  it(
    'in Java, with the same steps in the same order',
    () => {
      const java = getLanguageAdapter('java');
      const input = scenarios.map((scenario) =>
        scenario.map(({ target, type }) => `${target}\t${java.identifier(type)}`),
      );
      const steps = BY_HAND_STEPS.map((step) => java.identifier(step)).join(',');
      expect(runScenarios(javaClasses, 'CoffeeParityRunner', input, [steps])).toEqual(
        expected.map((observations) =>
          observations.map(({ accepted, called, beans, capsules }) =>
            [accepted, called.join(','), beans, capsules].join('\t'),
          ),
        ),
      );
    },
    JAVA_TIMEOUT,
  );

  /**
   * Java has interfaces, but no properties: where the contract of TypeScript names the property
   * `water`, the Java interface names its getter.
   */
  it(
    'in Java, whose interfaces name the members of the contracts of TypeScript',
    () => {
      const java = getLanguageAdapter('java');
      const inJava = (members: readonly string[]) =>
        members
          .map((member) => {
            const [name = '', parameters] = member.split('(');
            const getter = `get-${name}`;
            return java.identifier(parameters === undefined ? getter : name);
          })
          .sort()
          .join(',');
      const { coffee } = contractOf('abstraction', 'CoffeeMachine');
      const { bulbs } = contractOf('abstraction', 'Bulb');
      const [answers] = runScenarios(javaClasses, 'CoffeeParityRunner', [
        ['contract\tcoffee.CoffeeMachine', 'contract\tBulbs$Bulb'],
      ]);
      expect(answers).toEqual([inJava(coffee?.typescript ?? []), inJava(bulbs?.typescript ?? [])]);
    },
    JAVA_TIMEOUT,
  );

  it(
    'in C#, with the same steps in the same order',
    () => {
      const csharp = getLanguageAdapter('csharp');
      const input = scenarios.map((scenario) =>
        scenario.map(({ target, type }) => `${target}\t${csharp.member(type)}`),
      );
      const steps = BY_HAND_STEPS.map((step) => csharp.member(step)).join(',');
      expect(cs.runScenarios(csharpRunner, input, [steps])).toEqual(
        expected.map((observations) =>
          observations.map(({ accepted, called, beans, capsules }) =>
            [accepted, called.map((step) => csharp.member(step)).join(','), beans, capsules].join(
              '\t',
            ),
          ),
        ),
      );
    },
    cs.CSHARP_TIMEOUT,
  );

  /**
   * C# has interfaces with properties, as TypeScript has: where the contract of TypeScript names
   * the property `water`, the interface of C# names the property `Water`, and Java a getter.
   */
  it(
    'in C#, whose interfaces name the members of the contracts of TypeScript',
    () => {
      const csharp = getLanguageAdapter('csharp');
      const inCSharp = (members: readonly string[]) =>
        members
          .map((member) => csharp.member(member.split('(')[0] ?? ''))
          .sort()
          .join(',');
      const { coffee } = contractOf('abstraction', 'CoffeeMachine');
      const { bulbs } = contractOf('abstraction', 'Bulb');
      const [answers] = cs.runScenarios(csharpRunner, [
        ['contract\tCoffee.ICoffeeMachine', 'contract\tIBulb'],
      ]);
      expect(answers).toEqual([
        inCSharp(coffee?.typescript ?? []),
        inCSharp(bulbs?.typescript ?? []),
      ]);
    },
    cs.CSHARP_TIMEOUT,
  );

  it('in TypeScript', () => {
    expect(scenarios.map(runClasses({ BeanMachine, CapsuleMachine }))).toEqual(
      expected.map((observations) => observations.map(withoutSteps)),
    );
  });

  it('in JavaScript', async () => {
    const javascript = await loadJavaScript<CoffeeModule>('abstraction', 'coffee.js');
    expect(scenarios.map(runClasses(javascript))).toEqual(
      expected.map((observations) => observations.map(withoutSteps)),
    );
  });

  /**
   * JavaScript has no interfaces, so a comment writes the contract of both machines, and one line
   * the contract of the bulbs. Each names the members of the interface of its TypeScript twin, so
   * the two programs cannot drift apart.
   */
  it('in JavaScript, whose contracts in words name the members of CoffeeMachine and Bulb', () => {
    const machine = ['water', 'brew()', 'fill()'];
    expect(contractOf('abstraction', 'CoffeeMachine')).toEqual({
      coffee: { typescript: machine, javascript: machine },
    });
    expect(contractOf('abstraction', 'Bulb')).toEqual({
      bulbs: { typescript: ['light(power)'], javascript: ['light(power)'] },
    });
  });

  /**
   * The private steps of the capsule machine cannot be watched while they run, so the order of the
   * steps is read from the code of `brew` instead.
   */
  it.each([
    ['TypeScript', 'typescript/coffee.ts'],
    ['JavaScript', 'javascript/coffee.js'],
  ])('in %s, whose brew calls the steps of the picture in their order', (_language, path) => {
    const file = resolve(examples, path);
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.ES2023);
    expect(stepsOfBrew(source, 'BeanMachine')).toEqual(MACHINE_STEPS.beans);
    expect(stepsOfBrew(source, 'CapsuleMachine')).toEqual(MACHINE_STEPS.capsules);
  });

  it('with scenarios that reach every refusal on the machines that allow it', () => {
    const steps = scenarios.flatMap((scenario) => replay(scenario).steps.slice(1));
    const refusals = new Set(
      steps.flatMap(({ outcome }) =>
        outcome?.status === 'refused' ? [`${outcome.target} ${outcome.reason}`] : [],
      ),
    );
    expect([...refusals].sort()).toEqual([
      'beans no-water',
      'capsules no-such-step',
      'capsules no-water',
    ]);
  });
});

/**
 * When a learner runs the program by hand on the capsule machine, the code panel shows the call
 * and says how each language refuses it. These tests ask the languages themselves.
 */
describe('what the code panel says about calling a step of the capsule machine', () => {
  const opening = coffeeCode(replay([]).current).statements;
  const byHand = (target: CoffeeObject): readonly Statement[] =>
    coffeeCode(replay([request(target, 'by-hand')]).current).statements;

  it('is what Python does while the program runs', () => {
    const python = getLanguageAdapter('python');
    const [refused] = byHand('capsules');
    if (!refused) throw new Error('The capsule machine shows no statement');
    expect(python.write(refused)).toContain('# raises AttributeError');
    const program = [
      'from coffee import BeanMachine, CapsuleMachine',
      ...opening.map((statement) => python.write(statement)),
      ...byHand('beans').map((statement) => python.write(statement)),
      'print(beans.water)',
      'try:',
      `    ${python.write(refused)}`,
      'except AttributeError:',
      '    print("AttributeError")',
      'print(capsules.water)',
    ].join('\n');
    const result = spawnSync('python3', ['-c', program], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['2', 'AttributeError', '3']);
  });

  it('is what JavaScript does while the program runs', () => {
    const javascript = getLanguageAdapter('javascript');
    const [refused] = byHand('capsules');
    if (!refused) throw new Error('The capsule machine shows no statement');
    expect(javascript.write(refused)).toContain('// throws TypeError');
    const program = [
      'import { BeanMachine, CapsuleMachine } from "./coffee.js";',
      ...opening.map((statement) => javascript.write(statement)),
      ...byHand('beans').map((statement) => javascript.write(statement)),
      'console.log(beans.water);',
      'try {',
      `  ${javascript.write(refused)}`,
      '} catch (error) {',
      '  console.log(error.constructor.name);',
      '}',
      'console.log(capsules.water);',
    ].join('\n');
    const result = runJavaScript('abstraction', program);
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['2', 'TypeError', '3']);
  });

  it('is what the TypeScript compiler reports before the program runs', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = [
      'import { BeanMachine, CapsuleMachine } from "./coffee.ts";',
      ...opening.map((statement) => typescript.write(statement)),
      ...byHand('beans').map((statement) => typescript.write(statement)),
      ...byHand('capsules').map((statement) => typescript.write(statement)),
    ];
    const errors = typeCheck(lines.join('\n'), resolve(examples, 'typescript'));
    expect(errors).toHaveLength(1);
    const [error] = errors;
    expect(error?.line).toBe(lines.length - 1);
    expect(lines.at(-1)).toContain(`// error TS${error?.code}: property does not exist`);
  });

  it(
    'is what the Java compiler reports before the program runs',
    () => {
      const java = getLanguageAdapter('java');
      const lines = javaProgram(
        ['coffee.BeanMachine', 'coffee.CapsuleMachine'],
        [...opening, ...byHand('beans'), ...byHand('capsules')].map((statement) =>
          java.write(statement),
        ),
      );
      const { errors } = compileProgram(javaClasses, lines);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      // The last statement stands before the brace that closes `main`.
      expect(error?.line).toBe(lines.length - 1);
      const announced = announcedError(lines.at(-2));
      expect(error?.message.slice(0, announced.length)).toBe(announced);
    },
    JAVA_TIMEOUT,
  );

  it(
    'is what the C# compiler reports before the program runs',
    () => {
      const csharp = getLanguageAdapter('csharp');
      const lines = cs.csharpProgram(
        ['Coffee'],
        [...opening, ...byHand('beans'), ...byHand('capsules')].map((statement) =>
          csharp.write(statement),
        ),
      );
      const { errors, folder } = cs.compileProgram('abstraction', lines);
      cs.removeCSharp(folder);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      expect(error?.line).toBe(lines.length);
      const announced = cs.announcedError(lines.at(-1));
      expect(error?.code).toBe(announced.code);
      expect(error?.message).toContain(announced.text);
    },
    cs.CSHARP_TIMEOUT,
  );
});

function replay(commands: readonly CoffeeCommand[]) {
  return Timeline.replay(new CoffeeEngine(), commands);
}

function runEngine(scenario: CoffeeCommand[]): Observation[] {
  return replay(scenario)
    .steps.slice(1)
    .map(({ state, outcome }) => {
      if (!outcome) throw new Error('A recorded request lost its outcome');
      const isPumpEmpty = outcome.status === 'refused' && outcome.reason === 'no-water';
      return {
        accepted: outcome.status === 'accepted',
        called: isPumpEmpty ? [...outcome.ran, outcome.failed] : [...outcome.ran],
        beans: state.beans.water,
        capsules: state.capsules.water,
      };
    });
}

/** The machines, which the JavaScript module has with the same names. */
interface CoffeeModule {
  readonly BeanMachine: typeof BeanMachine;
  readonly CapsuleMachine: typeof CapsuleMachine;
}

/** Runs a scenario through the machines of TypeScript or of JavaScript. */
function runClasses({ BeanMachine: Beans, CapsuleMachine: Capsules }: CoffeeModule) {
  return (scenario: CoffeeCommand[]): Omit<Observation, 'called'>[] => {
    const machines = { beans: new Beans(), capsules: new Capsules() };
    return scenario.map(({ target, type }) => {
      const machine = machines[target];
      let accepted = true;
      if (type === 'fill') machine.fill();
      else if (type === 'brew') accepted = machine.brew();
      else accepted = byHand(machine);
      return { accepted, beans: machines.beans.water, capsules: machines.capsules.water };
    });
  };
}

/**
 * The compiler of TypeScript refuses the steps of the capsule machine in a program. While the
 * program runs, a method that does not exist is `undefined`, and calling it throws a `TypeError`.
 */
function byHand(machine: object): boolean {
  let result: unknown = false;
  try {
    for (const step of BY_HAND_STEPS) {
      result = (Reflect.get(machine, step) as () => unknown).call(machine);
    }
  } catch (error) {
    if (error instanceof TypeError) return false;
    throw error;
  }
  return result === true;
}

/** The methods that `brew` of a class calls on `this`, in order, without the `#` of a private one. */
function stepsOfBrew(source: ts.SourceFile, className: string): string[] {
  const declaration = source.statements
    .filter(ts.isClassDeclaration)
    .find((candidate) => candidate.name?.text === className);
  const brew = declaration?.members
    .filter(ts.isMethodDeclaration)
    .find((member) => ts.isIdentifier(member.name) && member.name.text === 'brew');
  if (!brew?.body) throw new Error(`${className} has no brew method`);
  const steps: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.expression.kind === ts.SyntaxKind.ThisKeyword
    ) {
      steps.push(node.expression.name.text.replace(/^#/, ''));
    }
    ts.forEachChild(node, visit);
  };
  visit(brew.body);
  return steps;
}

function request(target: CoffeeObject, type: CoffeeOperation): CoffeeCommand {
  return { target, type };
}

function pseudoRandomScenarios(count: number, length: number): CoffeeCommand[][] {
  let seed = 11;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  return Array.from({ length: count }, () =>
    Array.from({ length }, () => request(pick(COFFEE_OBJECTS), pick(COFFEE_OPERATIONS))),
  );
}
