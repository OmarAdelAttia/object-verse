import type { SimulationEngine, Transition } from './engine.ts';
import type { TimelineStep } from './timeline.ts';

/**
 * The assembly laboratory of the lesson _Object relationships_. Simplified educational rules, not a
 * model of buildings or sports: a house makes its rooms when it is built, and a team is put
 * together from players who exist before it.
 */

/** The rooms of the house, in the order in which the house makes them. */
export const ROOMS = ['kitchen', 'living-room', 'bedroom'] as const;
export type Room = (typeof ROOMS)[number];

/** The players exist from the start of the program, before any team. */
export const PLAYERS = ['mia', 'sam', 'lea'] as const;
export type Player = (typeof PLAYERS)[number];

/** The complete, immutable state of the laboratory at one moment. */
export interface AssemblyState {
  /** The house and the rooms that it made. `null` before it is built and after it is demolished. */
  readonly house: { readonly rooms: readonly Room[] } | null;
  /** The team and its players, in the order in which they joined. `null` when there is none. */
  readonly team: { readonly players: readonly Player[] } | null;
}

/**
 * `build` and `demolish` the house, `form` and `dissolve` the team, `take` a room out of the house,
 * and let a player `leave` or `join` the team.
 */
export type AssemblyCommand =
  | { readonly type: 'build' | 'demolish' | 'form' | 'dissolve' }
  | { readonly type: 'take'; readonly room: Room }
  | { readonly type: 'leave' | 'join'; readonly player: Player };

export type AssemblyOutcome =
  /** The house made its rooms itself. */
  | { readonly status: 'accepted'; readonly type: 'build'; readonly rooms: readonly Room[] }
  /** The rooms went with the house, because nothing else had them. */
  | { readonly status: 'accepted'; readonly type: 'demolish'; readonly rooms: readonly Room[] }
  /** The team holds the players, who were there before it. */
  | { readonly status: 'accepted'; readonly type: 'form'; readonly players: readonly Player[] }
  /** The players stay when the team goes. */
  | { readonly status: 'accepted'; readonly type: 'dissolve'; readonly players: readonly Player[] }
  | {
      readonly status: 'accepted';
      readonly type: 'leave' | 'join';
      readonly player: Player;
      /** The players of the team afterwards. */
      readonly players: readonly Player[];
    }
  | { readonly status: 'refused'; readonly type: 'build'; readonly reason: 'built-already' }
  | { readonly status: 'refused'; readonly type: 'demolish'; readonly reason: 'no-house' }
  | { readonly status: 'refused'; readonly type: 'form'; readonly reason: 'formed-already' }
  | { readonly status: 'refused'; readonly type: 'dissolve'; readonly reason: 'no-team' }
  /**
   * The class of the house offers no way to take a room out, so its rooms stay its own. This is a
   * decision of the class, not a rule of the language.
   */
  | {
      readonly status: 'refused';
      readonly type: 'take';
      readonly room: Room;
      readonly reason: 'kept-by-house' | 'no-house';
    }
  | {
      readonly status: 'refused';
      readonly type: 'leave' | 'join';
      readonly player: Player;
      readonly reason: 'no-team' | 'not-in-team' | 'in-team-already';
    };

export type AssemblyStep = TimelineStep<AssemblyState, AssemblyCommand, AssemblyOutcome>;

const START: AssemblyState = Object.freeze({ house: null, team: null });

// Each step keeps a frozen state, as in the other lessons, so that recorded history cannot be
// edited.
const withTeam = (state: AssemblyState, players: readonly Player[] | null): AssemblyState =>
  Object.freeze({
    ...state,
    team: players ? Object.freeze({ players: Object.freeze([...players]) }) : null,
  });

/**
 * Two wholes with parts. Removing the house removes the rooms that it made, because nothing else
 * has them. Removing the team leaves the players, who were there before it.
 */
export class AssemblyEngine implements SimulationEngine<
  AssemblyState,
  AssemblyCommand,
  AssemblyOutcome
> {
  readonly initialState: AssemblyState = START;

  execute(
    state: AssemblyState,
    command: AssemblyCommand,
  ): Transition<AssemblyState, AssemblyOutcome> {
    const { house, team } = state;
    switch (command.type) {
      case 'build':
        if (house) return refuse(state, { type: 'build', reason: 'built-already' });
        return {
          state: Object.freeze({ ...state, house: Object.freeze({ rooms: ROOMS }) }),
          outcome: { status: 'accepted', type: 'build', rooms: ROOMS },
        };
      case 'demolish':
        if (!house) return refuse(state, { type: 'demolish', reason: 'no-house' });
        return {
          state: Object.freeze({ ...state, house: null }),
          outcome: { status: 'accepted', type: 'demolish', rooms: house.rooms },
        };
      case 'form':
        if (team) return refuse(state, { type: 'form', reason: 'formed-already' });
        return {
          state: withTeam(state, PLAYERS),
          outcome: { status: 'accepted', type: 'form', players: PLAYERS },
        };
      case 'dissolve':
        if (!team) return refuse(state, { type: 'dissolve', reason: 'no-team' });
        return {
          state: withTeam(state, null),
          outcome: { status: 'accepted', type: 'dissolve', players: team.players },
        };
      case 'take':
        return refuse(state, {
          type: 'take',
          room: command.room,
          reason: house ? 'kept-by-house' : 'no-house',
        });
      case 'leave':
      case 'join':
        return this.#member(state, command.type, command.player);
    }
  }

  #member(
    state: AssemblyState,
    type: 'leave' | 'join',
    player: Player,
  ): Transition<AssemblyState, AssemblyOutcome> {
    const { team } = state;
    if (!team) return refuse(state, { type, player, reason: 'no-team' });
    const isMember = team.players.includes(player);
    if (type === 'leave' && !isMember)
      return refuse(state, { type, player, reason: 'not-in-team' });
    if (type === 'join' && isMember) {
      return refuse(state, { type, player, reason: 'in-team-already' });
    }
    const players =
      type === 'leave'
        ? team.players.filter((member) => member !== player)
        : [...team.players, player];
    return {
      state: withTeam(state, players),
      outcome: { status: 'accepted', type, player, players: Object.freeze([...players]) },
    };
  }
}

type Refusal = Extract<AssemblyOutcome, { readonly status: 'refused' }>;

/** `Omit` for each member of a union, so that each refusal keeps its own reasons. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

const refuse = (
  state: AssemblyState,
  outcome: OmitEach<Refusal, 'status'>,
): Transition<AssemblyState, AssemblyOutcome> => ({
  state,
  outcome: { status: 'refused', ...outcome },
});

/** Guards data from outside the program, such as a saved session. */
export function isAssemblyCommand(value: unknown): value is AssemblyCommand {
  if (typeof value !== 'object' || value === null) return false;
  const { type, room, player } = value as Partial<Record<'type' | 'room' | 'player', unknown>>;
  switch (type) {
    case 'build':
    case 'demolish':
    case 'form':
    case 'dissolve':
      return true;
    case 'take':
      return ROOMS.some((known) => known === room);
    case 'leave':
    case 'join':
      return PLAYERS.some((known) => known === player);
    default:
      return false;
  }
}
