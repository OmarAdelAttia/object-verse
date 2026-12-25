import { describe, expect, it } from 'vitest';
import {
  MEASURED,
  MEMORY_OPENING,
  MemoryEngine,
  NAMES,
  READINGS,
  Timeline,
  isMemoryCommand,
  memoryCode,
  memoryStatement,
  narrateMemory,
  reachableSamples,
  type MemoryCommand,
} from '../src/index.ts';

const engine = new MemoryEngine();
const run = (...commands: MemoryCommand[]) => Timeline.replay(engine, commands);
const last = (...commands: MemoryCommand[]) => run(...commands).current;

const create = (name: 'today' | 'backup' = 'today') => ({ type: 'create', name }) as const;
const backupToday = { type: 'alias', name: 'backup', sameAs: 'today' } as const;
const add = (name: 'today' | 'backup') => ({ type: 'add', name }) as const;
const release = (name: 'today' | 'backup' = 'backup') => ({ type: 'release', name }) as const;
const measure = { type: 'call', name: 'today' } as const;
const back = { type: 'return' } as const;

describe('the memory of names and objects', () => {
  it('starts with two names that lead to nothing, and keeps every state frozen', () => {
    expect(NAMES).toEqual(['today', 'backup']);
    expect(engine.initialState).toEqual({
      names: { today: null, backup: null },
      measuring: null,
      samples: [],
      nextId: 1,
    });
    const { state } = last(create(), backupToday, add('today'), measure);
    expect(Object.isFrozen(state)).toBe(true);
    expect(Object.isFrozen(state.names)).toBe(true);
    expect(Object.isFrozen(state.measuring)).toBe(true);
    expect(Object.isFrozen(state.samples)).toBe(true);
    expect(Object.isFrozen(state.samples[0])).toBe(true);
    expect(Object.isFrozen(state.samples[0]?.readings)).toBe(true);
  });

  it('makes a new sample that the name leads to', () => {
    const { state, outcome } = last(create());
    expect(state).toEqual({
      names: { today: 1, backup: null },
      measuring: null,
      samples: [{ id: 1, readings: [] }],
      nextId: 2,
    });
    expect(outcome).toEqual({
      status: 'accepted',
      type: 'create',
      name: 'today',
      sample: 1,
      before: null,
      released: [],
    });
  });

  it('gives a sample a second name without making or copying a sample', () => {
    const { state, outcome } = last(create(), backupToday);
    expect(state.names).toEqual({ today: 1, backup: 1 });
    expect(state.samples).toEqual([{ id: 1, readings: [] }]);
    expect(state.nextId).toBe(2);
    expect(outcome).toEqual({
      status: 'accepted',
      type: 'alias',
      name: 'backup',
      sameAs: 'today',
      sample: 1,
      before: null,
      released: [],
    });
  });

  it('adds a reading to the one sample, which every name that leads to it shows', () => {
    const first = last(create(), backupToday, add('today'));
    expect(first.state.samples).toEqual([{ id: 1, readings: [READINGS.today] }]);
    expect(first.outcome).toEqual({
      status: 'accepted',
      type: 'add',
      name: 'today',
      sample: 1,
      reading: 12,
      others: ['backup'],
    });
    const second = last(create(), backupToday, add('today'), add('backup'));
    expect(second.state.samples).toEqual([{ id: 1, readings: [12, READINGS.backup] }]);
    expect(second.outcome).toMatchObject({ name: 'backup', reading: 9, others: ['today'] });
    expect(last(create(), add('today')).outcome).toMatchObject({ others: [] });
  });

  it('moves only the name when it gets a new sample, and the old sample stays as it was', () => {
    const { state, outcome } = last(create(), backupToday, add('today'), create());
    expect(state).toEqual({
      names: { today: 2, backup: 1 },
      measuring: null,
      samples: [
        { id: 1, readings: [12] },
        { id: 2, readings: [] },
      ],
      nextId: 3,
    });
    expect(outcome).toMatchObject({ type: 'create', sample: 2, before: 1, released: [] });
  });

  it('lets go of a sample in the step in which its last name leaves it', () => {
    const dropped = last(create(), backupToday, add('today'), create(), release());
    expect(dropped.state.names).toEqual({ today: 2, backup: null });
    expect(dropped.state.samples).toEqual([{ id: 2, readings: [] }]);
    expect(dropped.outcome).toEqual({
      status: 'accepted',
      type: 'release',
      name: 'backup',
      before: 1,
      released: [{ id: 1, readings: [12] }],
    });

    const replaced = last(create(), add('today'), create());
    expect(replaced.state.samples).toEqual([{ id: 2, readings: [] }]);
    expect(replaced.outcome).toMatchObject({ before: 1, released: [{ id: 1, readings: [12] }] });

    // A name that follows another one away from its sample takes the last way to it along.
    const followed = last(create(), backupToday, create(), backupToday);
    expect(followed.state.names).toEqual({ today: 2, backup: 2 });
    expect(followed.outcome).toMatchObject({ before: 1, released: [{ id: 1, readings: [] }] });
  });

  it('never gives an id twice, also after a sample was let go', () => {
    const { state } = last(create(), create(), create('backup'), create());
    expect(state.samples.map(({ id }) => id)).toEqual([3, 4]);
    expect(state.nextId).toBe(5);
  });

  it('points a name to nothing when the other name leads to nothing', () => {
    const { state, outcome } = last(create(), { type: 'alias', name: 'today', sameAs: 'backup' });
    expect(state.names).toEqual({ today: null, backup: null });
    expect(state.samples).toEqual([]);
    expect(outcome).toMatchObject({ sample: null, before: 1, released: [{ id: 1 }] });
  });

  it('changes nothing when a name is pointed where it leads already', () => {
    const before = last(create(), backupToday);
    const again = engine.execute(before.state, backupToday);
    expect(again.state).toEqual(before.state);
    expect(again.outcome).toMatchObject({ sample: 1, before: 1, released: [] });
    const empty = engine.execute(engine.initialState, release());
    expect(empty.state).toEqual(engine.initialState);
    expect(empty.outcome).toMatchObject({ type: 'release', before: null, released: [] });
  });

  it('refuses to add to or measure nothing, and changes nothing then', () => {
    for (const command of [add('backup'), { type: 'call', name: 'backup' } as const]) {
      const { state, outcome } = engine.execute(last(create()).state, command);
      expect(state).toEqual(last(create()).state);
      expect(outcome).toEqual({
        status: 'refused',
        type: command.type,
        name: 'backup',
        reason: 'no-object',
      });
    }
  });

  it('runs measure in a frame of its own, whose name leads to the same sample', () => {
    const { state, outcome } = last(create(), backupToday, measure);
    expect(state.measuring).toEqual({ sample: 1 });
    expect(state.samples).toEqual([{ id: 1, readings: [MEASURED] }]);
    expect(outcome).toEqual({
      status: 'accepted',
      type: 'call',
      name: 'today',
      sample: 1,
      reading: 7,
    });
    expect([...reachableSamples(state)]).toEqual([1]);
  });

  it('lets the program wait while measure runs, and only measure can return', () => {
    const inside = last(create(), measure).state;
    for (const command of [
      create(),
      backupToday,
      release('today'),
      add('today'),
      measure,
    ] satisfies MemoryCommand[]) {
      const { state, outcome } = engine.execute(inside, command);
      expect(state).toBe(inside);
      expect(outcome).toEqual({ status: 'refused', type: command.type, reason: 'measuring' });
    }
    const { state, outcome } = engine.execute(inside, back);
    expect(state).toEqual({
      names: { today: 1, backup: null },
      measuring: null,
      samples: [{ id: 1, readings: [7] }],
      nextId: 2,
    });
    expect(outcome).toEqual({
      status: 'accepted',
      type: 'return',
      sample: 1,
      names: ['today'],
      released: [],
    });
    expect(engine.execute(state, back).outcome).toEqual({
      status: 'refused',
      type: 'return',
      reason: 'not-measuring',
    });
  });

  it('reaches the samples of the names of the program and of measure while it runs', () => {
    expect(reachableSamples({ names: { today: 2, backup: null }, measuring: null })).toEqual(
      new Set([2]),
    );
    expect(
      reachableSamples({ names: { today: null, backup: 1 }, measuring: { sample: 3 } }),
    ).toEqual(new Set([1, 3]));
  });

  it('accepts only commands it knows from outside the program', () => {
    for (const command of [
      create('backup'),
      backupToday,
      release(),
      add('today'),
      measure,
      back,
    ] satisfies MemoryCommand[]) {
      expect(isMemoryCommand(command)).toBe(true);
    }
    for (const value of [
      null,
      'create',
      { type: 'create' },
      { type: 'create', name: 'sample' },
      { type: 'alias', name: 'backup' },
      { type: 'alias', name: 'backup', sameAs: 'jar' },
      { type: 'copy', name: 'today' },
    ]) {
      expect(isMemoryCommand(value)).toBe(false);
    }
  });
});

describe('the code of the memory', () => {
  it('opens with two names that lead to nothing yet', () => {
    expect(MEMORY_OPENING).toEqual([
      { kind: 'empty', name: 'today', type: 'Sample' },
      { kind: 'empty', name: 'backup', type: 'Sample' },
    ]);
    expect(memoryCode(run().current)).toEqual({ statements: MEMORY_OPENING, region: null });
  });

  it('writes each request as one statement and marks the code that it runs', () => {
    const steps = run(create(), backupToday, add('backup'), release(), measure, back).steps;
    expect(steps.slice(1).map(memoryCode)).toEqual([
      {
        statements: [
          { kind: 'create', name: 'today', type: 'Sample', values: [], isAssignment: true },
        ],
        region: 'sample',
      },
      {
        statements: [{ kind: 'alias', name: 'backup', sameAs: 'today', isAssignment: true }],
        region: null,
      },
      { statements: [{ kind: 'call', name: 'backup', method: 'add', values: [9] }], region: 'add' },
      { statements: [{ kind: 'release', name: 'backup' }], region: null },
      {
        statements: [{ kind: 'function', name: 'measure', objects: ['today'], values: [] }],
        region: 'measure',
      },
      // The return of measure is no line of the program.
      { statements: [], region: null },
    ]);
    expect(memoryStatement(back)).toBeNull();
  });

  it('writes no line for a request that the program refuses', () => {
    expect(memoryCode(last(add('today')))).toEqual({ statements: [], region: null });
    expect(memoryCode(last(back))).toEqual({ statements: [], region: null });
  });
});

describe('the sentences of the memory', () => {
  const told = (...commands: MemoryCommand[]) => narrateMemory(last(...commands));

  it('tells the start, a new sample and a second name for it', () => {
    expect(narrateMemory(run().current)).toEqual([{ id: 'opened' }]);
    expect(told(create())).toEqual([{ id: 'created', name: 'today', sample: 1 }]);
    expect(told(create(), backupToday)).toEqual([
      { id: 'aliased', name: 'backup', sameAs: 'today', sample: 1 },
    ]);
    expect(told(create(), backupToday, backupToday)).toEqual([
      { id: 'same-already', name: 'backup', sample: 1 },
    ]);
  });

  it('tells which names see a reading, and that measure has its own name for the sample', () => {
    expect(told(create(), backupToday, add('today'))).toEqual([
      { id: 'added', name: 'today', sample: 1, reading: 12, others: ['backup'] },
    ]);
    expect(told(create(), measure)).toEqual([
      { id: 'called', name: 'today', sample: 1, reading: 7 },
    ]);
    expect(told(create(), backupToday, measure, back)).toEqual([
      { id: 'returned', sample: 1, names: ['today', 'backup'] },
    ]);
  });

  it('tells that a moved name leaves its sample where it was, and when nothing reaches it', () => {
    expect(told(create(), backupToday, create())).toEqual([
      { id: 'moved', name: 'today', sample: 2, from: 1 },
      { id: 'kept', sample: 1, names: ['backup'] },
    ]);
    expect(told(create(), create())).toEqual([
      { id: 'moved', name: 'today', sample: 2, from: 1 },
      { id: 'unreachable', samples: [1] },
    ]);
    expect(told(create(), backupToday, create(), release())).toEqual([
      { id: 'emptied', name: 'backup' },
      { id: 'unreachable', samples: [1] },
    ]);
    expect(told(create(), backupToday, release())).toEqual([
      { id: 'emptied', name: 'backup' },
      { id: 'kept', sample: 1, names: ['today'] },
    ]);
    expect(told(create(), backupToday, create(), backupToday)).toEqual([
      { id: 'aliased', name: 'backup', sameAs: 'today', sample: 2 },
      { id: 'unreachable', samples: [1] },
    ]);
    expect(told(create(), { type: 'alias', name: 'today', sameAs: 'backup' })).toEqual([
      { id: 'emptied', name: 'today' },
      { id: 'unreachable', samples: [1] },
    ]);
  });

  it('tells requests that change nothing', () => {
    expect(told(release())).toEqual([{ id: 'empty-already', name: 'backup' }]);
    expect(told(add('backup'))).toEqual([{ id: 'no-object', name: 'backup' }]);
    expect(told(create(), measure, create())).toEqual([{ id: 'measuring' }]);
    expect(told(back)).toEqual([{ id: 'not-measuring' }]);
  });
});
