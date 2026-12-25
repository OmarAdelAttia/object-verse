import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import {
  AssemblyEngine,
  PLAYER_NAMES,
  PLAYERS,
  ROOMS,
  ROOM_NAMES,
  Timeline,
  assemblyCode,
  type AssemblyCommand,
  type AssemblyStep,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import {
  House,
  Player,
  Team,
} from '../../../content/code-examples/object-relationships/typescript/assembly.ts';
import { getLanguageAdapter } from '../src/index.ts';
import { typeCheck } from './type-check.ts';

/**
 * The lesson Object relationships shows the house and the team three times: in the engine of the
 * animation, in Python and in TypeScript. These tests give all three the same requests and compare
 * after every step whether it changed something, the rooms of the house and the names of the team.
 */
interface Observation {
  readonly changed: boolean;
  readonly rooms: readonly string[] | null;
  readonly team: readonly string[] | null;
}

const examples = resolve(
  import.meta.dirname,
  '../../../content/code-examples/object-relationships',
);
const engine = new AssemblyEngine();
const replay = (commands: readonly AssemblyCommand[]) => Timeline.replay(engine, commands);

const build = { type: 'build' } as const;
const demolish = { type: 'demolish' } as const;
const form = { type: 'form' } as const;
const dissolve = { type: 'dissolve' } as const;

/** The example run of the lesson, and every request that the page never offers. */
const EXAMPLE: readonly AssemblyCommand[] = [
  build,
  form,
  { type: 'take', room: 'kitchen' },
  { type: 'leave', player: 'sam' },
  { type: 'join', player: 'sam' },
  demolish,
  dissolve,
];
const scenarios: readonly (readonly AssemblyCommand[])[] = [
  EXAMPLE,
  [
    demolish,
    dissolve,
    { type: 'take', room: 'bedroom' },
    { type: 'leave', player: 'mia' },
    { type: 'join', player: 'mia' },
    build,
    build,
    form,
    form,
    { type: 'join', player: 'lea' },
    { type: 'leave', player: 'lea' },
    { type: 'leave', player: 'lea' },
    demolish,
    demolish,
    dissolve,
    dissolve,
  ],
  ...pseudoRandomScenarios(40, 25),
];

const observe = ({ state, outcome }: AssemblyStep): Observation => ({
  changed: outcome?.status === 'accepted',
  rooms: state.house ? state.house.rooms.map((room) => ROOM_NAMES[room]) : null,
  team: state.team ? state.team.players.map((player) => PLAYER_NAMES[player]) : null,
});
const expected = scenarios.map((scenario) => replay(scenario).steps.slice(1).map(observe));

describe('the classes of the lesson Object relationships behave like the simulation', () => {
  it('in Python, with the same rooms and teams after every step', () => {
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'assembly_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify({
          players: PLAYER_NAMES,
          scenarios: scenarios.map((scenario) =>
            scenario.map((command) => [
              command.type,
              'room' in command ? command.room : 'player' in command ? command.player : null,
            ]),
          ),
        }),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    // The house offers its room names to read and nothing that hands a room out.
    expect(JSON.parse(result.stdout)).toEqual({ public: ['room_names'], observations: expected });
  });

  it('in TypeScript, with the same rooms and teams after every step', () => {
    expect(scenarios.map(runTypeScript)).toEqual(expected);
  });

  it('in TypeScript, whose house offers nothing that hands a room out', () => {
    expect(Object.getOwnPropertyNames(House.prototype).sort()).toEqual([
      'constructor',
      'roomNames',
    ]);
  });

  it('with scenarios that reach every outcome, also those that the page never offers', () => {
    const events = new Set(
      scenarios.flatMap((scenario) =>
        replay(scenario)
          .steps.slice(1)
          .map(({ outcome }) =>
            outcome?.status === 'refused'
              ? `${outcome.type} ${outcome.reason}`
              : (outcome?.type ?? ''),
          ),
      ),
    );
    expect([...events].sort()).toEqual([
      'build',
      'build built-already',
      'demolish',
      'demolish no-house',
      'dissolve',
      'dissolve no-team',
      'form',
      'form formed-already',
      'join',
      'join in-team-already',
      'join no-team',
      'leave',
      'leave no-team',
      'leave not-in-team',
      'take kept-by-house',
      'take no-house',
    ]);
  });
});

/**
 * The code panel writes a line for each step of the page. These tests run the lines of the example
 * run in both languages with the classes of the lesson. The line that tries to take the kitchen out
 * has to fail in the way that its comment says, and everything else has to run.
 */
describe('the program that the code panel shows', () => {
  const steps = replay(EXAMPLE).steps;
  const statements = steps.flatMap((step) => assemblyCode(step).statements);
  const last = steps.at(-1)?.state;

  it('runs in Python, where only taking a room raises an AttributeError', () => {
    const python = getLanguageAdapter('python');
    const source = [
      'from assembly import House, Player, Team',
      ...statements.map((statement) => {
        const line = python.write(statement);
        if (statement.kind !== 'call' || !statement.isMissing) return line;
        // The line has to stop the program as its comment says. The test catches that and goes on.
        return `try:\n    ${line}\nexcept AttributeError:\n    print("AttributeError")`;
      }),
      'print(house is None, team is None, mia.name, sam.name, lea.name)',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual([
      'AttributeError',
      'True True Mia Sam Lea',
    ]);
    expect(last).toEqual({ house: null, team: null });
  });

  it('passes the TypeScript compiler except for the one line that takes a room out', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = statements.map((statement) => typescript.write(statement));
    const imports = 'import { House, Player, Team } from "./assembly.ts";';
    const missing = lines.findIndex((line) => line.includes('takeRoom'));
    expect(missing).toBeGreaterThan(0);
    expect(typeCheck([imports, ...lines].join('\n'), resolve(examples, 'typescript'))).toEqual([
      { line: missing + 1, code: 2339 },
    ]);

    const runnable = lines.filter((_, index) => index !== missing);
    const { outputText } = ts.transpileModule(
      [
        ...runnable,
        'console.log(house === null, team === null, mia.name, sam.name, lea.name);',
      ].join('\n'),
      { compilerOptions: { target: ts.ScriptTarget.ES2023 } },
    );
    const printed: unknown[][] = [];
    runInNewContext(outputText, {
      House,
      Player,
      Team,
      console: { log: (...values: unknown[]) => printed.push(values) },
    });
    expect(printed).toEqual([[true, true, 'Mia', 'Sam', 'Lea']]);
  });
});

/** Runs a scenario with the TypeScript classes, following the same rules as the Python runner. */
function runTypeScript(scenario: readonly AssemblyCommand[]): Observation[] {
  const players = {
    mia: new Player(PLAYER_NAMES.mia),
    sam: new Player(PLAYER_NAMES.sam),
    lea: new Player(PLAYER_NAMES.lea),
  };
  let house: House | null = null;
  let team: Team | null = null;
  return scenario.map((command) => {
    let changed = false;
    if (command.type === 'build' && !house) [house, changed] = [new House(), true];
    else if (command.type === 'demolish' && house) [house, changed] = [null, true];
    else if (command.type === 'form' && !team)
      [team, changed] = [new Team(Object.values(players)), true];
    else if (command.type === 'dissolve' && team) [team, changed] = [null, true];
    else if ((command.type === 'leave' || command.type === 'join') && team) {
      // The class decides by itself whether the player is in the team already.
      const before = team.names.join();
      if (command.type === 'leave') team.remove(players[command.player]);
      else team.add(players[command.player]);
      changed = team.names.join() !== before;
    }
    return { changed, rooms: house?.roomNames ?? null, team: team?.names ?? null };
  });
}

function pseudoRandomScenarios(count: number, length: number): AssemblyCommand[][] {
  let seed = 41;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  const command = (): AssemblyCommand => {
    switch (
      pick([
        'build',
        'demolish',
        'form',
        'dissolve',
        'take',
        'leave',
        'join',
        'leave',
        'join',
      ] as const)
    ) {
      case 'take':
        return { type: 'take', room: pick(ROOMS) };
      case 'leave':
        return { type: 'leave', player: pick(PLAYERS) };
      case 'join':
        return { type: 'join', player: pick(PLAYERS) };
      case 'build':
        return build;
      case 'demolish':
        return demolish;
      case 'form':
        return form;
      case 'dissolve':
        return dissolve;
    }
  };
  return Array.from({ length: count }, () => Array.from({ length }, command));
}
