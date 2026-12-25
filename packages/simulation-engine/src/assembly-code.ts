import {
  PLAYERS,
  type AssemblyCommand,
  type AssemblyStep,
  type Player,
  type Room,
} from './assembly.ts';
import type { ExecutedCode, Statement } from './statement.ts';

/** The names of the players and the rooms, as the programs of the lesson give them. */
export const PLAYER_NAMES: Readonly<Record<Player, string>> = {
  mia: 'Mia',
  sam: 'Sam',
  lea: 'Lea',
};
export const ROOM_NAMES: Readonly<Record<Room, string>> = {
  kitchen: 'kitchen',
  'living-room': 'living room',
  bedroom: 'bedroom',
};

/**
 * The players exist before anything happens, each with a name of its own. The house and the team
 * are names that point to nothing yet.
 */
export const ASSEMBLY_OPENING: readonly Statement[] = [
  ...PLAYERS.map((player): Statement => ({
    kind: 'create',
    name: player,
    type: 'Player',
    values: [PLAYER_NAMES[player]],
  })),
  { kind: 'empty', name: 'house', type: 'House' },
  { kind: 'empty', name: 'team', type: 'Team' },
];

/**
 * The statement of a request, as the code panel and the buttons write it. Building runs the
 * constructor of `House`, which makes the rooms, and forming runs the one of `Team`, which only keeps
 * the players it is given. Demolishing and dissolving point the name to nothing. The house offers no
 * method that takes a room out, so that call is missing.
 */
export function assemblyStatement(command: AssemblyCommand): Statement {
  switch (command.type) {
    case 'build':
      return { kind: 'create', name: 'house', type: 'House', values: [], isAssignment: true };
    case 'form':
      return {
        kind: 'create',
        name: 'team',
        type: 'Team',
        values: [],
        objects: PLAYERS,
        isAssignment: true,
      };
    case 'demolish':
      return { kind: 'release', name: 'house' };
    case 'dissolve':
      return { kind: 'release', name: 'team' };
    case 'take':
      return {
        kind: 'call',
        name: 'house',
        method: 'take-room',
        values: [ROOM_NAMES[command.room]],
        isMissing: true,
      };
    case 'leave':
    case 'join':
      return {
        kind: 'call',
        name: 'team',
        method: command.type === 'leave' ? 'remove' : 'add',
        values: [],
        objects: [command.player],
      };
  }
}

/** The marked part of the class that a request runs when it changes something. */
const REGION: Readonly<Partial<Record<AssemblyCommand['type'], string>>> = {
  build: 'house',
  form: 'team',
  leave: 'team-remove',
  join: 'team-add',
};

/**
 * The program behind a recorded step. Demolishing and dissolving run no method, and requests that
 * change nothing mark no part of a class.
 */
export function assemblyCode({ command, outcome }: AssemblyStep): ExecutedCode {
  if (!command || !outcome) return { statements: ASSEMBLY_OPENING, region: null };
  return {
    statements: [assemblyStatement(command)],
    region: outcome.status === 'accepted' ? (REGION[command.type] ?? null) : null,
  };
}
