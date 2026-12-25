import { PLAYERS, type AssemblyStep, type Player, type Room } from './assembly.ts';

/**
 * What happened in a step of the assembly laboratory, as messages that each language phrases in its
 * own way. Removing a whole is told with what it took along and what stayed.
 */
export type AssemblyNarration =
  /** The players are there, and there is no house and no team yet. */
  | { readonly id: 'opened'; readonly players: readonly Player[] }
  /** The house made its rooms itself. */
  | { readonly id: 'built'; readonly rooms: readonly Room[] }
  /** The rooms went with the house, because nothing else had them. */
  | { readonly id: 'demolished'; readonly rooms: readonly Room[] }
  /** The team holds players who were there before it. */
  | { readonly id: 'formed'; readonly players: readonly Player[] }
  /** The players stayed when the team went. */
  | { readonly id: 'dissolved'; readonly players: readonly Player[] }
  /** The house offers no way to take a room out. */
  | { readonly id: 'kept'; readonly room: Room }
  /** `players` is the team afterwards, which may be empty. */
  | { readonly id: 'left' | 'joined'; readonly player: Player; readonly players: readonly Player[] }
  /** Requests that change nothing. */
  | { readonly id: 'built-already' | 'no-house' | 'formed-already' | 'no-team' }
  | { readonly id: 'not-in-team' | 'in-team-already'; readonly player: Player };

export function narrateAssembly({ command, outcome }: AssemblyStep): readonly AssemblyNarration[] {
  if (!command || !outcome) return [{ id: 'opened', players: PLAYERS }];
  if (outcome.status === 'refused') {
    switch (outcome.type) {
      case 'take':
        return outcome.reason === 'kept-by-house'
          ? [{ id: 'kept', room: outcome.room }]
          : [{ id: 'no-house' }];
      case 'leave':
      case 'join':
        return outcome.reason === 'no-team'
          ? [{ id: 'no-team' }]
          : [{ id: outcome.reason, player: outcome.player }];
      default:
        return [{ id: outcome.reason }];
    }
  }
  switch (outcome.type) {
    case 'build':
      return [{ id: 'built', rooms: outcome.rooms }];
    case 'demolish':
      return [{ id: 'demolished', rooms: outcome.rooms }];
    case 'form':
      return [{ id: 'formed', players: outcome.players }];
    case 'dissolve':
      return [{ id: 'dissolved', players: outcome.players }];
    case 'leave':
      return [{ id: 'left', player: outcome.player, players: outcome.players }];
    case 'join':
      return [{ id: 'joined', player: outcome.player, players: outcome.players }];
  }
}
