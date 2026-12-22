import { describe, expect, it } from 'vitest';
import {
  BY_HAND_STEPS,
  COFFEE_RULES,
  CoffeeEngine,
  MACHINE_STEPS,
  SWITCH_START,
  Timeline,
  coffeeCode,
  isCallableFromOutside,
  isCoffeeCommand,
  isLit,
  narrateCoffee,
  runSwitch,
  switchStatement,
  type CoffeeCommand,
  type CoffeeObject,
  type SwitchCommand,
} from '../src/index.ts';

const engine = new CoffeeEngine();
const run = (...commands: CoffeeCommand[]) => Timeline.replay(engine, commands);
const brew = (target: CoffeeObject): CoffeeCommand => ({ type: 'brew', target });
const fill = (target: CoffeeObject): CoffeeCommand => ({ type: 'fill', target });
const byHand = (target: CoffeeObject): CoffeeCommand => ({ type: 'by-hand', target });
const times = (count: number, command: CoffeeCommand): CoffeeCommand[] =>
  Array.from({ length: count }, () => command);

describe('the coffee engine', () => {
  it('starts with two machines whose tanks are full', () => {
    expect(engine.initialState).toEqual({ beans: { water: 3 }, capsules: { water: 3 } });
    expect(COFFEE_RULES.tank).toBe(3);
  });

  it('brews with the same button on both machines, each with its own steps', () => {
    const [, beans, capsules] = run(brew('beans'), brew('capsules')).steps;
    expect(beans?.outcome).toEqual({
      status: 'accepted',
      target: 'beans',
      ran: ['grind', 'heat', 'pump'],
      from: 3,
      to: 2,
    });
    expect(capsules?.outcome).toEqual({
      status: 'accepted',
      target: 'capsules',
      ran: ['pierce', 'heat', 'pump'],
      from: 3,
      to: 2,
    });
    expect(capsules?.state).toEqual({ beans: { water: 2 }, capsules: { water: 2 } });
  });

  it('says no when the tank is empty, after the steps before the pump have run', () => {
    const timeline = run(...times(4, brew('capsules')));
    expect(timeline.steps.map(({ outcome }) => outcome?.status ?? null)).toEqual([
      null,
      'accepted',
      'accepted',
      'accepted',
      'refused',
    ]);
    expect(timeline.current.outcome).toEqual({
      status: 'refused',
      target: 'capsules',
      reason: 'no-water',
      ran: ['pierce', 'heat'],
      failed: 'pump',
    });
    expect(timeline.current.state.capsules).toEqual({ water: 0 });
  });

  it('leaves the state untouched when it refuses, so a refusal changes nothing', () => {
    const empty = run(...times(3, brew('beans'))).current.state;
    expect(engine.execute(empty, brew('beans')).state).toBe(empty);
    expect(engine.execute(empty, byHand('beans')).state).toBe(empty);
    expect(engine.execute(empty, byHand('capsules')).state).toBe(empty);
  });

  it('fills a tank to the top, also one that is full already', () => {
    const timeline = run(brew('beans'), brew('beans'), fill('beans'), fill('beans'));
    const [filled, again] = timeline.steps.slice(3).map(({ outcome }) => outcome);
    expect(filled).toEqual({ status: 'accepted', target: 'beans', ran: [], from: 1, to: 3 });
    expect(again).toEqual({ status: 'accepted', target: 'beans', ran: [], from: 3, to: 3 });
    expect(timeline.current.state.beans).toEqual({ water: 3 });
  });

  it('makes the same cup by hand on the bean machine as its button does', () => {
    const byButton = run(brew('beans'), ...times(3, brew('beans')));
    const byProgram = run(byHand('beans'), ...times(3, byHand('beans')));
    expect(byProgram.steps.map(({ state }) => state)).toEqual(
      byButton.steps.map(({ state }) => state),
    );
    expect(byProgram.steps.map(({ outcome }) => outcome)).toEqual(
      byButton.steps.map(({ outcome }) => outcome),
    );
  });

  it('stops the program by hand at its first line on the capsule machine, whatever the water', () => {
    for (const timeline of [
      run(byHand('capsules')),
      run(...times(3, brew('capsules')), byHand('capsules')),
    ]) {
      expect(timeline.current.outcome).toEqual({
        status: 'refused',
        target: 'capsules',
        reason: 'no-such-step',
        ran: [],
        failed: 'grind',
      });
    }
  });

  it('lets other code call the steps of the bean machine only', () => {
    expect(BY_HAND_STEPS).toEqual(MACHINE_STEPS.beans);
    expect(BY_HAND_STEPS.every((step) => isCallableFromOutside('beans', step))).toBe(true);
    expect(MACHINE_STEPS.capsules.some((step) => isCallableFromOutside('capsules', step))).toBe(
      false,
    );
    expect(isCallableFromOutside('beans', 'pierce')).toBe(false);
  });

  it('records frozen states, so the past cannot be edited', () => {
    const states = run(brew('beans'), fill('beans'), brew('capsules')).steps.map(
      ({ state }) => state,
    );
    for (const state of states) {
      expect(Object.isFrozen(state)).toBe(true);
      expect(Object.isFrozen(state.beans)).toBe(true);
      expect(Object.isFrozen(state.capsules)).toBe(true);
    }
  });
});

describe('saved coffee commands', () => {
  it.each([
    [{ type: 'brew', target: 'beans' }, true],
    [{ type: 'fill', target: 'capsules' }, true],
    [{ type: 'by-hand', target: 'capsules' }, true],
    [{ type: 'grind', target: 'beans' }, false],
    [{ type: 'brew', target: 'kettle' }, false],
    [{ type: 'brew' }, false],
    [null, false],
    ['brew', false],
  ])('recognizes %j: %s', (value, expected) => {
    expect(isCoffeeCommand(value)).toBe(expected);
  });
});

describe('the program behind a recording of the coffee machines', () => {
  it('begins with both constructors and marks no part, because two classes run', () => {
    expect(coffeeCode(run().current)).toEqual({
      region: null,
      statements: [
        { kind: 'create', name: 'beans', type: 'BeanMachine', values: [] },
        { kind: 'create', name: 'capsules', type: 'CapsuleMachine', values: [] },
      ],
    });
  });

  it('presses a button of the contract with one call, also when it then says no', () => {
    const steps = run(brew('capsules'), fill('beans'), ...times(3, brew('beans')), brew('beans'))
      .steps.slice(1)
      .map(coffeeCode);
    expect(steps[0]).toEqual({
      region: 'capsule-brew',
      statements: [{ kind: 'call', name: 'capsules', method: 'brew', values: [] }],
    });
    expect(steps[1]).toEqual({
      region: 'bean-machine',
      statements: [{ kind: 'call', name: 'beans', method: 'fill', values: [] }],
    });
    expect(steps.at(-1)).toEqual({
      region: 'bean-brew',
      statements: [{ kind: 'call', name: 'beans', method: 'brew', values: [] }],
    });
  });

  it('calls the three steps by hand, and marks the call that the capsule machine refuses', () => {
    const [, beans, capsules] = run(byHand('beans'), byHand('capsules')).steps.map(coffeeCode);
    expect(beans).toEqual({
      region: 'bean-steps',
      statements: ['grind', 'heat', 'pump'].map((method) => ({
        kind: 'call',
        name: 'beans',
        method,
        values: [],
      })),
    });
    expect(capsules).toEqual({
      region: 'capsule-steps',
      statements: [
        { kind: 'call', name: 'capsules', method: 'grind', values: [], isMissing: true },
      ],
    });
  });
});

describe('the narration of the coffee machines', () => {
  const narrate = (...commands: CoffeeCommand[]) => run(...commands).steps.map(narrateCoffee);

  it('tells a button as its user sees it: a cup, or none', () => {
    expect(narrate(brew('beans'), ...times(3, brew('capsules')))).toEqual([
      [{ id: 'opened', water: 3 }],
      [{ id: 'brewed', target: 'beans', water: 2 }],
      [{ id: 'brewed', target: 'capsules', water: 2 }],
      [{ id: 'brewed', target: 'capsules', water: 1 }],
      [{ id: 'brewed', target: 'capsules', water: 0 }],
    ]);
    expect(narrate(...times(4, brew('beans'))).at(-1)).toEqual([{ id: 'empty', target: 'beans' }]);
  });

  it('tells the program by hand by its steps, because it had to know them', () => {
    const [, made, stopped] = narrate(byHand('beans'), byHand('capsules'));
    expect(made).toEqual([
      { id: 'by-hand', target: 'beans' },
      { id: 'brewed', target: 'beans', water: 2 },
    ]);
    expect(stopped).toEqual([{ id: 'no-such-step', target: 'capsules', step: 'grind' }]);
    expect(narrate(...times(3, brew('beans')), byHand('beans')).at(-1)).toEqual([
      { id: 'by-hand', target: 'beans' },
      { id: 'empty', target: 'beans' },
    ]);
  });

  it('tells whether filling changed anything', () => {
    const [, , filled, full] = narrate(brew('capsules'), fill('capsules'), fill('capsules'));
    expect(filled).toEqual([{ id: 'filled', target: 'capsules', water: 3 }]);
    expect(full).toEqual([{ id: 'full-already', target: 'capsules', water: 3 }]);
  });
});

describe('the switch and its bulbs', () => {
  const press = (...commands: SwitchCommand[]) => commands.reduce(runSwitch, SWITCH_START);
  const flip = { type: 'flip' } as const;

  it('gives light while it is on, with a filament bulb as with an LED', () => {
    expect(isLit(SWITCH_START)).toBe(false);
    expect(isLit(press(flip))).toBe(true);
    expect(isLit(press(flip, flip))).toBe(false);
    expect(isLit(press({ type: 'screw-in', bulb: 'led' }, flip))).toBe(true);
  });

  it('screws a new bulb in with the switch off', () => {
    expect(press(flip, { type: 'screw-in', bulb: 'led' })).toEqual({
      bulb: 'led',
      isOn: false,
      switchedOn: 0,
    });
  });

  it('has one bulb that breaks the promise: it lights only at every second switch-on', () => {
    const smart = { type: 'screw-in', bulb: 'smart' } as const;
    const states = [
      press(smart, flip),
      press(smart, flip, flip, flip),
      press(smart, flip, flip, flip, flip, flip),
    ];
    expect(states.map(isLit)).toEqual([false, true, false]);
    expect(states.map(({ isOn }) => isOn)).toEqual([true, true, true]);
  });

  it('writes what the switch asks for, and which bulb is screwed in', () => {
    expect(switchStatement(flip, press(flip))).toEqual({
      kind: 'call',
      name: 'bulb',
      method: 'light',
      values: [true],
    });
    expect(switchStatement(flip, press(flip, flip))).toMatchObject({ values: [false] });
    const smart = { type: 'screw-in', bulb: 'smart' } as const;
    expect(switchStatement(smart, press(smart))).toEqual({
      kind: 'create',
      name: 'bulb',
      type: 'SmartBulb',
      values: [],
    });
  });
});
