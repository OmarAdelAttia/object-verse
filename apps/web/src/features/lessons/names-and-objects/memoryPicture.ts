import type { LanguageAdapter } from '@objectverse/language-adapters';
import {
  memoryStatement,
  type MemoryCommand,
  type MemoryName,
  type MemoryOutcome,
  type MemoryStep,
  type Sample,
} from '@objectverse/simulation-engine';

/** A name of the program, or the parameter of `measure`, which exists while it runs. */
export type LabelName = MemoryName | 'sample';

/** What a step changed, as far as the picture draws it. */
export interface MemoryChange {
  readonly type: MemoryOutcome['type'] | null;
  /** The name that points somewhere else since this step. Its arrow is drawn anew. */
  readonly pointed: LabelName | null;
  /** The sample that was made in this step. */
  readonly created: number | null;
  /** The sample that got a reading, and the place of that reading in its list. */
  readonly added: { readonly sample: number; readonly index: number } | null;
  /** The names through which the new reading can be seen at once. */
  readonly seenBy: readonly MemoryName[];
  /** Samples that nothing reaches any more, as they were. Drawn once more for their exit. */
  readonly released: readonly Sample[];
  /** The sample of the frame of `measure`, which went in this step. */
  readonly returned: number | null;
  /** The name of a request that found no sample. */
  readonly empty: MemoryName | null;
  /** A request came while `measure` was running, and the program waited for it. */
  readonly waited: boolean;
}

export function changeOf({ state, outcome }: MemoryStep): MemoryChange {
  const none: MemoryChange = {
    type: outcome?.type ?? null,
    pointed: null,
    created: null,
    added: null,
    seenBy: [],
    released: [],
    returned: null,
    empty: null,
    waited: false,
  };
  if (!outcome) return none;
  if (outcome.status === 'refused') {
    if (outcome.reason === 'no-object') return { ...none, empty: outcome.name };
    return { ...none, waited: outcome.reason === 'measuring' };
  }
  const readingsOf = (id: number) => state.samples.find((sample) => sample.id === id)?.readings;
  switch (outcome.type) {
    case 'create':
      return {
        ...none,
        pointed: outcome.name,
        created: outcome.sample,
        released: outcome.released,
      };
    case 'alias':
    case 'release':
      return {
        ...none,
        pointed:
          outcome.before === (outcome.type === 'alias' ? outcome.sample : null)
            ? null
            : outcome.name,
        released: outcome.released,
      };
    case 'add':
      return {
        ...none,
        added: { sample: outcome.sample, index: (readingsOf(outcome.sample)?.length ?? 1) - 1 },
        seenBy: [outcome.name, ...outcome.others],
      };
    case 'call':
      return {
        ...none,
        pointed: 'sample',
        added: { sample: outcome.sample, index: (readingsOf(outcome.sample)?.length ?? 1) - 1 },
      };
    case 'return':
      return { ...none, returned: outcome.sample, released: outcome.released };
  }
}

/** What a name points to when it points to no sample: `None` in Python, `null` in TypeScript. */
export const nothingLiteral = ({ id }: LanguageAdapter): string =>
  id === 'python' ? 'None' : 'null';

/**
 * A request as its button shows it in _Developer_: the statement of the code panel without the
 * semicolon of TypeScript. The return of `measure` is no statement of the program, so it has none.
 */
export function requestCode(adapter: LanguageAdapter, command: MemoryCommand): string | null {
  const statement = memoryStatement(command);
  return statement ? adapter.write(statement).replace(/;$/, '') : null;
}
