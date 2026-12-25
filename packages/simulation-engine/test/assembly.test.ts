import { describe, expect, it } from 'vitest';
import {
  ASSEMBLY_OPENING,
  AssemblyEngine,
  PLAYERS,
  ROOMS,
  Timeline,
  assemblyCode,
  isAssemblyCommand,
  narrateAssembly,
  type AssemblyCommand,
} from '../src/index.ts';

const engine = new AssemblyEngine();
const run = (...commands: AssemblyCommand[]) => Timeline.replay(engine, commands);
const last = (...commands: AssemblyCommand[]) => run(...commands).current;
const build = { type: 'build' } as const;
const demolish = { type: 'demolish' } as const;
const form = { type: 'form' } as const;
const dissolve = { type: 'dissolve' } as const;

describe('the assembly laboratory', () => {
  it('starts with three players, no house and no team, and keeps every state frozen', () => {
    expect(engine.initialState).toEqual({ house: null, team: null });
    expect(PLAYERS).toEqual(['mia', 'sam', 'lea']);
    expect(Object.isFrozen(engine.initialState)).toBe(true);
    const { state } = last(build, form);
    expect(Object.isFrozen(state)).toBe(true);
    expect(Object.isFrozen(state.house)).toBe(true);
    expect(Object.isFrozen(state.team?.players)).toBe(true);
  });

  it('builds a house that makes its three rooms itself', () => {
    const { state, outcome } = last(build);
    expect(state.house).toEqual({ rooms: ['kitchen', 'living-room', 'bedroom'] });
    expect(outcome).toEqual({ status: 'accepted', type: 'build', rooms: ROOMS });
  });

  it('removes the rooms with the house, and leaves the team as it was', () => {
    const { state, outcome } = last(build, form, demolish);
    expect(state).toEqual({ house: null, team: { players: PLAYERS } });
    expect(outcome).toEqual({ status: 'accepted', type: 'demolish', rooms: ROOMS });
  });

  it('puts the team together from the players, who stay when it is dissolved', () => {
    expect(last(form).state.team).toEqual({ players: ['mia', 'sam', 'lea'] });
    const { state, outcome } = last(build, form, dissolve);
    expect(state).toEqual({ house: { rooms: ROOMS }, team: null });
    expect(outcome).toEqual({ status: 'accepted', type: 'dissolve', players: PLAYERS });
  });

  it('lets a player leave and join again, at the end of the team', () => {
    const leave = { type: 'leave', player: 'sam' } as const;
    const join = { type: 'join', player: 'sam' } as const;
    expect(last(form, leave).outcome).toEqual({
      status: 'accepted',
      type: 'leave',
      player: 'sam',
      players: ['mia', 'lea'],
    });
    expect(last(form, leave, join).state.team).toEqual({ players: ['mia', 'lea', 'sam'] });
    expect(last(form, leave, leave).outcome).toMatchObject({ reason: 'not-in-team' });
    expect(last(form, join).outcome).toMatchObject({ reason: 'in-team-already' });
  });

  it('keeps a team without players, which can take them in again', () => {
    const leaving = PLAYERS.map((player) => ({ type: 'leave', player }) as const);
    expect(last(form, ...leaving).state.team).toEqual({ players: [] });
    expect(last(form, ...leaving, { type: 'join', player: 'lea' }).state.team).toEqual({
      players: ['lea'],
    });
  });

  it('refuses to take a room out of the house, which offers no way to do it', () => {
    const take = { type: 'take', room: 'kitchen' } as const;
    const before = last(build).state;
    const { state, outcome } = last(build, take);
    expect(state).toEqual(before);
    expect(outcome).toEqual({
      status: 'refused',
      type: 'take',
      room: 'kitchen',
      reason: 'kept-by-house',
    });
    expect(last(take).outcome).toMatchObject({ reason: 'no-house' });
  });

  it.each([
    [[build, build], 'built-already'],
    [[demolish], 'no-house'],
    [[build, demolish, demolish], 'no-house'],
    [[form, form], 'formed-already'],
    [[dissolve], 'no-team'],
    [[{ type: 'leave', player: 'mia' }], 'no-team'],
    [[{ type: 'join', player: 'mia' }], 'no-team'],
  ] as const)('refuses %j and changes nothing (%s)', (commands, reason) => {
    const timeline = run(...commands);
    const { state, outcome } = timeline.current;
    expect(outcome).toMatchObject({ status: 'refused', reason });
    expect(state).toEqual(timeline.steps.at(-2)?.state);
  });

  it('builds a new house after demolishing one, with new rooms', () => {
    expect(last(build, demolish, build).state.house).toEqual({ rooms: ROOMS });
  });

  it('accepts only commands that it knows, such as those of a saved session', () => {
    for (const command of [build, demolish, form, dissolve])
      expect(isAssemblyCommand(command)).toBe(true);
    expect(isAssemblyCommand({ type: 'take', room: 'bedroom' })).toBe(true);
    expect(isAssemblyCommand({ type: 'join', player: 'lea' })).toBe(true);
    for (const value of [
      null,
      'build',
      { type: 'paint' },
      { type: 'take', room: 'attic' },
      { type: 'take' },
      { type: 'leave', player: 'max' },
      { type: 'join', room: 'kitchen' },
    ]) {
      expect(isAssemblyCommand(value)).toBe(false);
    }
  });
});

describe('the code of the assembly laboratory', () => {
  const code = (...commands: AssemblyCommand[]) => run(...commands).steps.map(assemblyCode);

  it('opens with the three players and two names that point to nothing', () => {
    expect(code()[0]).toEqual({
      statements: [
        { kind: 'create', name: 'mia', type: 'Player', values: ['Mia'] },
        { kind: 'create', name: 'sam', type: 'Player', values: ['Sam'] },
        { kind: 'create', name: 'lea', type: 'Player', values: ['Lea'] },
        { kind: 'empty', name: 'house', type: 'House' },
        { kind: 'empty', name: 'team', type: 'Team' },
      ],
      region: null,
    });
    expect(ASSEMBLY_OPENING).toHaveLength(5);
  });

  it('writes each step with the part of the class that runs', () => {
    const [, ...steps] = code(
      build,
      form,
      { type: 'leave', player: 'sam' },
      { type: 'join', player: 'sam' },
      { type: 'take', room: 'living-room' },
      demolish,
      dissolve,
    );
    expect(steps).toEqual([
      {
        statements: [
          { kind: 'create', name: 'house', type: 'House', values: [], isAssignment: true },
        ],
        region: 'house',
      },
      {
        statements: [
          {
            kind: 'create',
            name: 'team',
            type: 'Team',
            values: [],
            objects: PLAYERS,
            isAssignment: true,
          },
        ],
        region: 'team',
      },
      {
        statements: [
          { kind: 'call', name: 'team', method: 'remove', values: [], objects: ['sam'] },
        ],
        region: 'team-remove',
      },
      {
        statements: [{ kind: 'call', name: 'team', method: 'add', values: [], objects: ['sam'] }],
        region: 'team-add',
      },
      {
        statements: [
          {
            kind: 'call',
            name: 'house',
            method: 'take-room',
            values: ['living room'],
            isMissing: true,
          },
        ],
        region: null,
      },
      { statements: [{ kind: 'release', name: 'house' }], region: null },
      { statements: [{ kind: 'release', name: 'team' }], region: null },
    ]);
  });

  it('marks no part of a class for a request that changes nothing', () => {
    expect(code(build, build).at(-1)?.region).toBeNull();
    expect(code({ type: 'leave', player: 'mia' }).at(-1)?.region).toBeNull();
  });
});

describe('the narration of the assembly laboratory', () => {
  const told = (...commands: AssemblyCommand[]) => narrateAssembly(last(...commands));

  it('tells what a removal took along and what stayed', () => {
    expect(narrateAssembly(run().current)).toEqual([{ id: 'opened', players: PLAYERS }]);
    expect(told(build)).toEqual([{ id: 'built', rooms: ROOMS }]);
    expect(told(build, demolish)).toEqual([{ id: 'demolished', rooms: ROOMS }]);
    expect(told(form)).toEqual([{ id: 'formed', players: PLAYERS }]);
    expect(told(form, dissolve)).toEqual([{ id: 'dissolved', players: PLAYERS }]);
    expect(told(build, { type: 'take', room: 'kitchen' })).toEqual([
      { id: 'kept', room: 'kitchen' },
    ]);
    expect(told(form, { type: 'leave', player: 'lea' })).toEqual([
      { id: 'left', player: 'lea', players: ['mia', 'sam'] },
    ]);
    expect(told(form, { type: 'leave', player: 'lea' }, { type: 'join', player: 'lea' })).toEqual([
      { id: 'joined', player: 'lea', players: ['mia', 'sam', 'lea'] },
    ]);
  });

  it.each([
    [[build, build], { id: 'built-already' }],
    [[demolish], { id: 'no-house' }],
    [[{ type: 'take', room: 'kitchen' }], { id: 'no-house' }],
    [[form, form], { id: 'formed-already' }],
    [[dissolve], { id: 'no-team' }],
    [[{ type: 'join', player: 'sam' }], { id: 'no-team' }],
    [[form, { type: 'join', player: 'sam' }], { id: 'in-team-already', player: 'sam' }],
    [
      [form, { type: 'leave', player: 'sam' }, { type: 'leave', player: 'sam' }],
      { id: 'not-in-team', player: 'sam' },
    ],
  ] as const)('tells a request that changes nothing: %j', (commands, message) => {
    expect(told(...commands)).toEqual([message]);
  });
});
