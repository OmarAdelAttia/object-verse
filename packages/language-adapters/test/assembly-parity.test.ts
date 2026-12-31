import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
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
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  House,
  Player,
  Team,
} from '../../../content/code-examples/object-relationships/typescript/assembly.ts';
import { getLanguageAdapter } from '../src/index.ts';
import {
  JAVA_TIMEOUT,
  announcedError,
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
 * The lesson Object relationships shows the house and the team in the engine of the animation and
 * in every language. These tests give all of them the same requests and compare after every step
 * whether it changed something, the rooms of the house and the names of the team.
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
/** The classes of the lesson, which the JavaScript module has with the same names. */
interface AssemblyModule {
  readonly House: typeof House;
  readonly Player: typeof Player;
  readonly Team: typeof Team;
}
const TYPESCRIPT: AssemblyModule = { House, Player, Team };
const LANGUAGES = [
  ['TypeScript', (): Promise<AssemblyModule> => Promise.resolve(TYPESCRIPT)],
  ['JavaScript', () => loadJavaScript<AssemblyModule>('object-relationships', 'assembly.js')],
] as const;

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

/**
 * The players as the Java and C# runners get them (`java/AssemblyParityRunner.java`,
 * `csharp/AssemblyParityRunner.cs`): key and name.
 */
const PLAYERS_OF_RUNNERS = [PLAYERS.map((player) => `${player}:${PLAYER_NAMES[player]}`).join(',')];

/** The Java classes of the lesson and the runner of these tests, compiled once for all of them. */
let javaClasses = '';
beforeAll(() => {
  javaClasses = compileJava('object-relationships', ['assembly'], ['AssemblyParityRunner.java']);
}, JAVA_TIMEOUT);
afterAll(() => {
  removeJava(javaClasses);
});

/** The C# classes of the lesson with the runner of these tests. */
let csharpRunner = '';
beforeAll(() => {
  csharpRunner = cs.compileRunner('object-relationships', [], 'AssemblyParityRunner');
}, cs.CSHARP_TIMEOUT);
afterAll(() => {
  if (csharpRunner) cs.removeCSharp(dirname(csharpRunner));
});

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

  /** The runners write whether a step changed something, the rooms and the team, between tabs. */
  const input = scenarios.map((scenario) =>
    scenario.map((command) => {
      const argument =
        'room' in command ? [command.room] : 'player' in command ? [command.player] : [];
      return [command.type, ...argument].join('\t');
    }),
  );
  const lines = expected.map((observations) =>
    observations.map(({ changed, rooms, team }) =>
      [changed, rooms?.join(',') ?? 'null', team?.join(',') ?? 'null'].join('\t'),
    ),
  );

  it(
    'in Java, with the same rooms and teams after every step',
    () => {
      expect(runScenarios(javaClasses, 'AssemblyParityRunner', input, PLAYERS_OF_RUNNERS)).toEqual(
        lines,
      );
    },
    JAVA_TIMEOUT,
  );

  it(
    'in C#, with the same rooms and teams after every step',
    () => {
      expect(cs.runScenarios(csharpRunner, input, PLAYERS_OF_RUNNERS)).toEqual(lines);
    },
    cs.CSHARP_TIMEOUT,
  );

  it(
    'in Java, whose house offers nothing that hands a room out',
    () => {
      expect(
        runScenarios(
          javaClasses,
          'AssemblyParityRunner',
          [['public\tassembly.House']],
          PLAYERS_OF_RUNNERS,
        ),
      ).toEqual([['getRoomNames']]);
    },
    JAVA_TIMEOUT,
  );

  /** A C# class makes its properties public too; the house has none, only the method. */
  it(
    'in C#, whose house offers nothing that hands a room out',
    () => {
      expect(
        cs.runScenarios(csharpRunner, [['public\tRelationships.House']], PLAYERS_OF_RUNNERS),
      ).toEqual([['GetRoomNames']]);
    },
    cs.CSHARP_TIMEOUT,
  );

  it.each(LANGUAGES)('in %s, with the same rooms and teams after every step', async (_, load) => {
    expect(scenarios.map(runClasses(await load()))).toEqual(expected);
  });

  it.each(LANGUAGES)('in %s, whose house offers nothing that hands a room out', async (_, load) => {
    const { House: HouseClass } = await load();
    expect(Object.getOwnPropertyNames(HouseClass.prototype).sort()).toEqual([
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
 * run in every language with the classes of the lesson. The line that tries to take the kitchen out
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

  it('runs in JavaScript, where only taking a room throws a TypeError', () => {
    const javascript = getLanguageAdapter('javascript');
    const missing = statements.filter(
      (statement) => statement.kind === 'call' && statement.isMissing,
    );
    expect(missing.map((statement) => javascript.write(statement))).toEqual([
      expect.stringContaining('// throws TypeError') as string,
    ]);
    const source = [
      'import { House, Player, Team } from "./assembly.js";',
      ...statements.map((statement) => {
        const line = javascript.write(statement);
        if (!missing.includes(statement)) return line;
        // The line has to stop the program as its comment says. The test catches that and goes on.
        return `try {\n  ${line}\n} catch (error) {\n  console.log(error.constructor.name);\n}`;
      }),
      'console.log(house === null, team === null, mia.name, sam.name, lea.name);',
    ].join('\n');
    const result = runJavaScript('object-relationships', source);
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['TypeError', 'true true Mia Sam Lea']);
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

  it(
    'passes the Java compiler except for the one line that takes a room out',
    () => {
      const java = getLanguageAdapter('java');
      const imports = ['assembly.House', 'assembly.Player', 'assembly.Team'];
      const lines = statements.map((statement) => java.write(statement));
      const program = javaProgram(imports, lines);
      const missing = program.findIndex((line) => line.includes('takeRoom'));
      expect(missing).toBeGreaterThan(0);
      const { errors } = compileProgram(javaClasses, program);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      expect(error?.line).toBe(missing + 1);
      const announced = announcedError(program[missing]);
      expect(error?.message.slice(0, announced.length)).toBe(announced);

      const report =
        'IO.println((house == null) + " " + (team == null) + " " + mia.name + " " + sam.name + " " + lea.name);';
      const runnable = lines.filter((line) => !line.includes('takeRoom'));
      const result = compileProgram(javaClasses, javaProgram(imports, [...runnable, report])).run();
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd().split('\n')).toEqual(['true true Mia Sam Lea']);
    },
    JAVA_TIMEOUT,
  );

  /** C# writes a truth value with a capital letter, as Python does. */
  it(
    'passes the C# compiler except for the one line that takes a room out',
    () => {
      const csharp = getLanguageAdapter('csharp');
      const usings = ['Relationships'];
      const lines = statements.map((statement) => csharp.write(statement));
      const program = cs.csharpProgram(usings, lines);
      const missing = program.findIndex((line) => line.includes('TakeRoom'));
      expect(missing).toBeGreaterThan(0);
      const checked = cs.compileProgram('object-relationships', program);
      cs.removeCSharp(checked.folder);
      expect(checked.errors).toHaveLength(1);
      const [error] = checked.errors;
      expect(error?.line).toBe(missing + 1);
      const announced = cs.announcedError(program[missing]);
      expect(error?.code).toBe(announced.code);
      expect(error?.message).toContain(announced.text);

      const report =
        'Console.WriteLine($"{house == null} {team == null} {mia.Name} {sam.Name} {lea.Name}");';
      const runnable = lines.filter((line) => !line.includes('TakeRoom'));
      const compiled = cs.compileProgram(
        'object-relationships',
        cs.csharpProgram(usings, [...runnable, report]),
      );
      const result = compiled.run();
      cs.removeCSharp(compiled.folder);
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd().split('\n')).toEqual(['True True Mia Sam Lea']);
    },
    cs.CSHARP_TIMEOUT,
  );
});

/**
 * Runs a scenario with the classes of TypeScript or of JavaScript, following the same rules as the
 * Python runner.
 */
function runClasses({ House: HouseClass, Player: PlayerClass, Team: TeamClass }: AssemblyModule) {
  return (scenario: readonly AssemblyCommand[]): Observation[] => {
    const players = {
      mia: new PlayerClass(PLAYER_NAMES.mia),
      sam: new PlayerClass(PLAYER_NAMES.sam),
      lea: new PlayerClass(PLAYER_NAMES.lea),
    };
    let house: House | null = null;
    let team: Team | null = null;
    return scenario.map((command) => {
      let changed = false;
      if (command.type === 'build' && !house) [house, changed] = [new HouseClass(), true];
      else if (command.type === 'demolish' && house) [house, changed] = [null, true];
      else if (command.type === 'form' && !team)
        [team, changed] = [new TeamClass(Object.values(players)), true];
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
  };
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
