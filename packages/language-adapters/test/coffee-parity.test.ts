import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
import { describe, expect, it } from 'vitest';
import {
  BeanMachine,
  CapsuleMachine,
} from '../../../content/code-examples/abstraction/typescript/coffee.ts';
import { getLanguageAdapter } from '../src/index.ts';
import { typeCheck } from './type-check.ts';

/**
 * The abstraction lesson shows both coffee machines three times: in the engine of the animation, in
 * Python and in TypeScript. These tests give all three the same requests and compare what each
 * answered and how much water each machine keeps. They also compare the steps that ran, in order,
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

  it('in TypeScript', () => {
    expect(scenarios.map(runTypeScript)).toEqual(
      expected.map((observations) => observations.map(withoutSteps)),
    );
  });

  /**
   * The private steps of the TypeScript capsule machine cannot be watched while they run, so the
   * order of the steps is read from the code of `brew` instead.
   */
  it('in TypeScript, whose brew calls the steps of the picture in their order', () => {
    const file = resolve(examples, 'typescript', 'coffee.ts');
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

function runTypeScript(scenario: CoffeeCommand[]): Omit<Observation, 'called'>[] {
  const machines = { beans: new BeanMachine(), capsules: new CapsuleMachine() };
  return scenario.map(({ target, type }) => {
    const machine = machines[target];
    let accepted = true;
    if (type === 'fill') machine.fill();
    else if (type === 'brew') accepted = machine.brew();
    else accepted = byHand(machine);
    return { accepted, beans: machines.beans.water, capsules: machines.capsules.water };
  });
}

/**
 * The compiler refuses the steps of the capsule machine in a program. While the program runs, a
 * method that does not exist is `undefined`, and calling it throws a `TypeError`.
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
