import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import {
  CAR_OPERATIONS,
  CarFactoryEngine,
  PAINT_COLORS,
  Timeline,
  type CarOperation,
  type FactoryCommand,
  type PaintColor,
} from '@objectverse/simulation-engine';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Car } from '../../../content/code-examples/classes-and-objects/typescript/car.ts';
import { getLanguageAdapter } from '../src/index.ts';
import * as cs from './csharp.ts';
import { JAVA_TIMEOUT, compileJava, removeJava, runScenarios } from './java.ts';
import { loadJavaScript } from './javascript.ts';

/**
 * The lesson shows one car in the animation's engine and as a class in every language. These tests
 * run the same scenarios through all of them and compare every state, so the code a learner reads
 * is known to behave like the car a learner sees.
 */
type Action = { type: CarOperation } | { type: 'repaint'; color: PaintColor };

interface Observation {
  accepted: boolean;
  color: string;
  engineOn: boolean;
  speed: number;
  fuel: number;
}

const scenarios: Action[][] = [
  // Every boundary on purpose: speed limit, braking to zero, empty tank, refuelling.
  actions('accelerate', 'start', 'start', ...repeat('accelerate', 7), 'switch-off', 'refuel'),
  actions('start', ...repeat('accelerate', 5), ...repeat('brake', 6), 'switch-off', 'switch-off'),
  actions(
    'start',
    ...repeat('accelerate', 6),
    ...repeat('brake', 6),
    ...repeat('accelerate', 5),
    ...repeat('brake', 5),
    'refuel',
    'refuel',
    'accelerate',
  ),
  ...pseudoRandomScenarios(60, 40),
];

const expected = scenarios.map(runEngine);

describe('the lesson code behaves like the simulation', () => {
  it('in TypeScript', () => {
    expect(scenarios.map(runClass(Car))).toEqual(expected);
  });

  it('in JavaScript', async () => {
    const javascript = await loadJavaScript<{ Car: typeof Car }>('classes-and-objects', 'car.js');
    expect(scenarios.map(runClass(javascript.Car))).toEqual(expected);
  });

  it('in Python', () => {
    const python = getLanguageAdapter('python');
    const input = scenarios.map((scenario) =>
      scenario.map((action) => [
        python.identifier(action.type),
        action.type === 'repaint' ? action.color : null,
      ]),
    );
    const result = spawnSync(
      'python3',
      [
        resolve(import.meta.dirname, 'parity_runner.py'),
        resolve(import.meta.dirname, '../../../content/code-examples/classes-and-objects/python'),
      ],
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

  describe('in Java', () => {
    let classes = '';
    beforeAll(() => {
      classes = compileJava('classes-and-objects', ['cars'], ['CarParityRunner.java']);
    }, JAVA_TIMEOUT);
    afterAll(() => {
      removeJava(classes);
    });

    /** The runner writes what each method returned and the fields of the car, between tabs. */
    it(
      'with the same answers and fields',
      () => {
        const java = getLanguageAdapter('java');
        const input = scenarios.map((scenario) =>
          scenario.map((action) =>
            [
              java.identifier(action.type),
              ...(action.type === 'repaint' ? [action.color] : []),
            ].join('\t'),
          ),
        );
        expect(runScenarios(classes, 'CarParityRunner', input)).toEqual(
          expected.map((states) =>
            states.map(({ accepted, color, engineOn, speed, fuel }) =>
              [accepted, color, engineOn, speed, fuel].join('\t'),
            ),
          ),
        );
      },
      JAVA_TIMEOUT,
    );
  });

  describe('in C#', () => {
    let runner = '';
    beforeAll(() => {
      runner = cs.compileRunner('classes-and-objects', [], 'CarParityRunner');
    }, cs.CSHARP_TIMEOUT);
    afterAll(() => {
      cs.removeCSharp(dirname(runner));
    });

    /** The runner writes what each method returned and the properties of the car, between tabs. */
    it(
      'with the same answers and properties',
      () => {
        const csharp = getLanguageAdapter('csharp');
        const input = scenarios.map((scenario) =>
          scenario.map((action) =>
            [csharp.member(action.type), ...(action.type === 'repaint' ? [action.color] : [])].join(
              '\t',
            ),
          ),
        );
        expect(cs.runScenarios(runner, input)).toEqual(
          expected.map((states) =>
            states.map(({ accepted, color, engineOn, speed, fuel }) =>
              [accepted, color, engineOn, speed, fuel].join('\t'),
            ),
          ),
        );
      },
      cs.CSHARP_TIMEOUT,
    );
  });

  it('with scenarios that reach every refusal', () => {
    const accepted = expected.flat().filter((observation) => observation.accepted).length;
    expect(accepted).toBeGreaterThan(0);
    expect(expected.flat().length - accepted).toBeGreaterThan(0);
    expect(expected.flat().some(({ fuel }) => fuel === 0)).toBe(true);
    expect(expected.flat().some(({ speed }) => speed === 60)).toBe(true);
  });
});

function runEngine(scenario: Action[]): Observation[] {
  const commands: FactoryCommand[] = [
    { type: 'manufacture' },
    ...scenario.map((action): FactoryCommand => ({ ...action, carId: 'car-1' })),
  ];
  return Timeline.replay(new CarFactoryEngine(), commands)
    .steps.slice(2)
    .map(({ state, outcome }) => {
      const car = state.cars[0];
      if (!car || !outcome) throw new Error('The scenario lost its car');
      const { color, engineOn, speed, fuel } = car;
      return { accepted: outcome.status === 'accepted', color, engineOn, speed, fuel };
    });
}

/** Runs a scenario through the class `Car` of TypeScript or of JavaScript. */
function runClass(CarClass: typeof Car) {
  return (scenario: Action[]): Observation[] => {
    const car = new CarClass();
    return scenario.map((action) => {
      const accepted = callMethod(car, action);
      const { color, engineOn, speed, fuel } = car;
      return { accepted, color, engineOn, speed, fuel };
    });
  };
}

function callMethod(car: Car, action: Action): boolean {
  switch (action.type) {
    case 'start':
      return car.start();
    case 'switch-off':
      return car.switchOff();
    case 'accelerate':
      return car.accelerate();
    case 'brake':
      return car.brake();
    case 'refuel':
      return car.refuel();
    case 'repaint':
      return car.repaint(action.color);
  }
}

function actions(...types: CarOperation[]): Action[] {
  return types.map((type) => ({ type }));
}

function repeat(type: CarOperation, times: number): CarOperation[] {
  return Array.from({ length: times }, () => type);
}

function pseudoRandomScenarios(count: number, length: number): Action[][] {
  let seed = 42;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  return Array.from({ length: count }, () =>
    Array.from({ length }, (): Action => {
      // Accelerating is made more likely, otherwise the limits are rarely reached.
      const choice = random(CAR_OPERATIONS.length + 4);
      const type = CAR_OPERATIONS[choice];
      if (type) return { type };
      if (choice > CAR_OPERATIONS.length) return { type: 'accelerate' };
      return { type: 'repaint', color: PAINT_COLORS[random(PAINT_COLORS.length)] ?? 'red' };
    }),
  );
}
