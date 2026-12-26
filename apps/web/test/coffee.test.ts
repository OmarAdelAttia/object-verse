import { getLanguageAdapter } from '@objectverse/language-adapters';
import {
  CoffeeEngine,
  Timeline,
  type CoffeeCommand,
  type CoffeeObject,
  type CoffeeOperation,
  type CoffeeStep,
} from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import {
  keysOf,
  lampsOf,
  missingStepOf,
  requestCode,
  screenOf,
  stepCode,
} from '@/features/lessons/abstraction/coffeePicture.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { coffeeSimulation, tasksAchievedBy } from '@/features/lessons/abstraction/session.ts';

const engine = new CoffeeEngine();
/** The step after a few requests, as the lesson records it. */
const after = (...commands: CoffeeCommand[]): CoffeeStep =>
  Timeline.replay(engine, commands).current;

const command = (type: CoffeeOperation, target: CoffeeObject): CoffeeCommand => ({ type, target });
const brew = (target: CoffeeObject) => command('brew', target);
const byHand = (target: CoffeeObject) => command('by-hand', target);
const fill = (target: CoffeeObject) => command('fill', target);
/** Three cups empty a full tank. */
const emptied = (target: CoffeeObject) => [brew(target), brew(target), brew(target)];

describe('the picture of a coffee machine', () => {
  it.each([
    ['brewing runs every step', [brew('beans')], 'beans', ['pass', 'pass', 'pass']],
    [
      'the capsule machine runs its own steps',
      [brew('capsules')],
      'capsules',
      ['pass', 'pass', 'pass'],
    ],
    [
      'an empty tank stops at the pump',
      [...emptied('beans'), brew('beans')],
      'beans',
      ['pass', 'pass', 'fail'],
    ],
    [
      'by hand, the bean machine runs the same steps',
      [byHand('beans')],
      'beans',
      ['pass', 'pass', 'pass'],
    ],
    [
      'by hand with an empty tank, the pump fails',
      [...emptied('beans'), byHand('beans')],
      'beans',
      ['pass', 'pass', 'fail'],
    ],
    [
      'by hand, the capsule machine reaches none',
      [byHand('capsules')],
      'capsules',
      ['skip', 'skip', 'skip'],
    ],
  ] as const)('lights the lamps: %s', (_, commands, object, results) => {
    expect(lampsOf(after(...commands), object)).toEqual(results);
  });

  it('lights no lamp of a machine that was not asked to brew, or was only filled', () => {
    expect(lampsOf(after(), 'beans')).toBeNull();
    expect(lampsOf(after(brew('capsules')), 'beans')).toBeNull();
    expect(lampsOf(after(fill('beans')), 'beans')).toBeNull();
  });

  it('lights the keys only when a program called the steps itself', () => {
    expect(keysOf(after(brew('beans')), 'beans')).toBeNull();
    expect(keysOf(after(byHand('beans')), 'beans')).toEqual(['pass', 'pass', 'pass']);
    // The capsule machine has no keys, because its steps are private.
    expect(keysOf(after(byHand('capsules')), 'capsules')).toBeNull();
  });

  it('shows the step that the capsule machine does not have', () => {
    expect(missingStepOf(after(byHand('capsules')), 'capsules')).toBe('grind');
    expect(missingStepOf(after(byHand('capsules')), 'beans')).toBeNull();
    expect(missingStepOf(after(...emptied('capsules'), brew('capsules')), 'capsules')).toBeNull();
  });

  it('says on its screen what happened', () => {
    expect(screenOf(after(), 'beans')).toEqual({ kind: 'ready' });
    expect(screenOf(after(brew('beans')), 'beans')).toEqual({ kind: 'coffee' });
    expect(screenOf(after(brew('beans')), 'capsules')).toEqual({ kind: 'ready' });
    expect(screenOf(after(byHand('beans')), 'beans')).toEqual({ kind: 'coffee' });
    expect(screenOf(after(...emptied('beans'), brew('beans')), 'beans')).toEqual({
      kind: 'no-water',
    });
    expect(screenOf(after(byHand('capsules')), 'capsules')).toEqual({
      kind: 'no-such-step',
      step: 'grind',
    });
    expect(screenOf(after(fill('capsules')), 'capsules')).toEqual({ kind: 'filled' });
  });
});

describe('the code of a coffee machine', () => {
  const python = getLanguageAdapter('python');
  const typescript = getLanguageAdapter('typescript');
  const javascript = getLanguageAdapter('javascript');

  it('names the steps as each language does, also the private ones', () => {
    expect(stepCode(python, 'grind', false)).toBe('grind()');
    expect(stepCode(typescript, 'grind', false)).toBe('grind()');
    expect(stepCode(python, 'pierce', true)).toBe('_pierce()');
    expect(stepCode(typescript, 'pierce', true)).toBe('#pierce()');
    expect(stepCode(javascript, 'pierce', true)).toBe('#pierce()');
  });

  it('writes a button of the contract as a call', () => {
    expect(requestCode(python, brew('beans'))).toBe('beans.brew()');
    expect(requestCode(typescript, fill('capsules'))).toBe('capsules.fill()');
    expect(requestCode(javascript, brew('beans'))).toBe('beans.brew()');
  });

  it('writes cups with Western digits in both languages', () => {
    expect(numberFormat('en')(3)).toBe('3');
    expect(numberFormat('ar')(3)).toBe('3');
  });
});

describe('the tasks of the lesson', () => {
  it.each([
    ['a cup from the bean machine', [brew('beans')], ['brew-beans']],
    ['a cup from the capsule machine', [brew('capsules')], ['brew-capsules']],
    ['a cup by hand', [byHand('beans')], ['by-hand-beans']],
    ['the steps by hand on the capsule machine', [byHand('capsules')], []],
    ['the last cup of a tank', emptied('beans'), ['brew-beans']],
    ['a press on an empty bean machine', [...emptied('beans'), brew('beans')], ['empty-beans']],
    [
      'a press on an empty capsule machine',
      [...emptied('capsules'), brew('capsules')],
      ['empty-capsules'],
    ],
    ['by hand on an empty bean machine', [...emptied('beans'), byHand('beans')], ['empty-beans']],
    ['filling an empty tank', [...emptied('capsules'), fill('capsules')], ['refill']],
    ['filling a tank that is not empty', [brew('beans'), fill('beans')], []],
    ['filling a full tank', [fill('beans')], []],
  ] as const)('counts %s', (_, commands, tasks) => {
    expect(tasksAchievedBy(after(...commands))).toEqual(tasks);
  });

  it('has a task for every task of the outline, and no other', () => {
    // The tasks of the replay step are done on the timeline, not by the machines.
    const outlined = coffeeSimulation.outline.steps.flatMap((step) =>
      step.kind === 'workbench' ? (step.tasks ?? []) : [],
    );
    const commands = [
      brew('beans'),
      brew('capsules'),
      byHand('beans'),
      byHand('capsules'),
      brew('beans'),
      brew('beans'),
      fill('beans'),
      ...emptied('capsules'),
    ];
    const achieved = Timeline.replay(engine, commands).steps.flatMap(tasksAchievedBy);
    expect([...new Set(achieved)].sort()).toEqual([...outlined].sort());
  });
});

describe('the example and the prediction', () => {
  it('shows a cup from each machine, both programs by hand, an empty tank and a refill', () => {
    const { steps } = Timeline.replay(engine, coffeeSimulation.exampleRun);
    const outcomes = steps.flatMap(({ outcome }) => (outcome ? [outcome] : []));
    const refusals = outcomes.flatMap((outcome) =>
      outcome.status === 'refused' ? [`${outcome.target}:${outcome.reason}`] : [],
    );
    expect(refusals).toEqual(['capsules:no-such-step', 'beans:no-water']);
    expect(steps.flatMap(tasksAchievedBy)).toEqual(
      expect.arrayContaining(['brew-beans', 'brew-capsules', 'by-hand-beans', 'refill']),
    );
    expect(steps.at(-1)?.state).toEqual({ beans: { water: 3 }, capsules: { water: 2 } });
  });

  it('asks about the steps of the bean machine on the capsule machine, which has none of them', () => {
    const { prediction } = coffeeSimulation;
    expect(prediction.setup).toEqual([]);
    expect(prediction.isReady(after(...emptied('capsules')).state)).toBe(true);
    expect(after(prediction.event).outcome).toEqual({
      status: 'refused',
      target: 'capsules',
      reason: 'no-such-step',
      ran: [],
      failed: 'grind',
    });
  });
});
