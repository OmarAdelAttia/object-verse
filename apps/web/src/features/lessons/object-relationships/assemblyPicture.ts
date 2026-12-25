import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  assemblyStatement,
  type AssemblyCommand,
  type AssemblyOutcome,
  type AssemblyStep,
  type Player,
  type Room,
} from '@objectverse/simulation-engine';

/** What a step changed, as far as the picture draws it. */
export interface AssemblyChange {
  readonly type: AssemblyOutcome['type'] | null;
  /** The rooms that went with the house in this step. */
  readonly demolished: readonly Room[] | null;
  /** The players of the team that was dissolved in this step. */
  readonly dissolved: readonly Player[] | null;
  /** Players who are still here although their team, or their place in it, just went. */
  readonly stayed: readonly Player[];
  /** The room that the house kept in this step. */
  readonly kept: Room | null;
  readonly joined: Player | null;
}

export function changeOf({ outcome }: AssemblyStep): AssemblyChange {
  const none: AssemblyChange = {
    type: outcome?.type ?? null,
    demolished: null,
    dissolved: null,
    stayed: [],
    kept: null,
    joined: null,
  };
  if (!outcome) return none;
  if (outcome.status === 'refused') {
    return outcome.type === 'take' && outcome.reason === 'kept-by-house'
      ? { ...none, kept: outcome.room }
      : none;
  }
  switch (outcome.type) {
    case 'demolish':
      return { ...none, demolished: outcome.rooms };
    case 'dissolve':
      return { ...none, dissolved: outcome.players, stayed: outcome.players };
    case 'leave':
      return { ...none, stayed: [outcome.player] };
    case 'join':
      return { ...none, joined: outcome.player };
    default:
      return none;
  }
}

/** What a name points to when it points to nothing: `None` in Python, `null` in TypeScript. */
export const nothingLiteral = ({ id }: LanguageAdapter): string =>
  id === 'python' ? 'None' : 'null';

/**
 * A request as its button shows it in _Developer_: the statement of the code panel, without the
 * comment that says how a language refuses it, and without the semicolon of TypeScript.
 */
export function requestCode(adapter: LanguageAdapter, command: AssemblyCommand): string {
  const statement = assemblyStatement(command);
  if (statement.kind === 'call' && statement.isMissing) {
    const { isMissing: _isMissing, ...offered } = statement;
    return adapter.write(offered).replace(/;$/, '');
  }
  return adapter.write(statement).replace(/;$/, '');
}
