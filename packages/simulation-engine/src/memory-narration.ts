import { namesOf, type MemoryName, type MemoryStep } from './memory.ts';

/**
 * What happened in a step of the memory, as messages that each language phrases in its own way.
 * Moving a name is told with the sample that stayed where it was, and losing the last name with the
 * sample that nothing reaches any more.
 */
export type MemoryNarration =
  /** Both names lead to nothing, and there is no sample yet. */
  | { readonly id: 'opened' }
  /** A new sample, and the name, which led to nothing before, leads to it. */
  | { readonly id: 'created'; readonly name: MemoryName; readonly sample: number }
  /** The name leads to `sample` now. The sample `from`, which it led to before, did not move. */
  | {
      readonly id: 'moved';
      readonly name: MemoryName;
      readonly sample: number;
      readonly from: number;
    }
  /** The name leads to the same sample as `sameAs`. There is still only one sample. */
  | {
      readonly id: 'aliased';
      readonly name: MemoryName;
      readonly sameAs: MemoryName;
      readonly sample: number;
    }
  /** The name led there already. */
  | { readonly id: 'same-already'; readonly name: MemoryName; readonly sample: number | null }
  /** The name leads to nothing now. */
  | { readonly id: 'emptied'; readonly name: MemoryName }
  /** The name led to nothing already. */
  | { readonly id: 'empty-already'; readonly name: MemoryName }
  /** The sample got a reading through `name`, and `others` lead to the same sample. */
  | {
      readonly id: 'added';
      readonly name: MemoryName;
      readonly sample: number;
      readonly reading: number;
      readonly others: readonly MemoryName[];
    }
  /** `measure` runs with a name of its own for the sample of `name`, and added its reading. */
  | {
      readonly id: 'called';
      readonly name: MemoryName;
      readonly sample: number;
      readonly reading: number;
    }
  /** `measure` returned. Its name went with its frame, and `names` still lead to the sample. */
  | { readonly id: 'returned'; readonly sample: number; readonly names: readonly MemoryName[] }
  /** The sample that a name left stays, because `names` still lead to it. */
  | { readonly id: 'kept'; readonly sample: number; readonly names: readonly MemoryName[] }
  /** No name leads to these samples any more, so the program cannot use them again. */
  | { readonly id: 'unreachable'; readonly samples: readonly number[] }
  /** Requests that change nothing. */
  | { readonly id: 'no-object'; readonly name: MemoryName }
  | { readonly id: 'measuring' | 'not-measuring' };

export function narrateMemory({ state, command, outcome }: MemoryStep): readonly MemoryNarration[] {
  if (!command || !outcome) return [{ id: 'opened' }];
  if (outcome.status === 'refused') {
    return outcome.reason === 'no-object'
      ? [{ id: 'no-object', name: outcome.name }]
      : [{ id: outcome.reason }];
  }
  /** What became of the sample that a name left: it stays, or nothing reaches it any more. */
  const left = (before: number | null): readonly MemoryNarration[] => {
    if (before === null) return [];
    if (outcome.type !== 'add' && outcome.type !== 'call' && outcome.released.length > 0) {
      return [{ id: 'unreachable', samples: outcome.released.map(({ id }) => id) }];
    }
    return [{ id: 'kept', sample: before, names: namesOf(state, before) }];
  };
  switch (outcome.type) {
    case 'create': {
      const { name, sample, before } = outcome;
      return before === null
        ? [{ id: 'created', name, sample }]
        : [{ id: 'moved', name, sample, from: before }, ...left(before)];
    }
    case 'alias': {
      const { name, sameAs, sample, before } = outcome;
      if (sample === before) return [{ id: 'same-already', name, sample }];
      const pointed: MemoryNarration =
        sample === null ? { id: 'emptied', name } : { id: 'aliased', name, sameAs, sample };
      return [pointed, ...left(before)];
    }
    case 'release': {
      const { name, before } = outcome;
      return before === null
        ? [{ id: 'empty-already', name }]
        : [{ id: 'emptied', name }, ...left(before)];
    }
    case 'add': {
      const { name, sample, reading, others } = outcome;
      return [{ id: 'added', name, sample, reading, others }];
    }
    case 'call': {
      const { name, sample, reading } = outcome;
      return [{ id: 'called', name, sample, reading }];
    }
    case 'return': {
      const { sample, names, released } = outcome;
      const lost: readonly MemoryNarration[] =
        released.length > 0 ? [{ id: 'unreachable', samples: released.map(({ id }) => id) }] : [];
      return [{ id: 'returned', sample, names }, ...lost];
    }
  }
}
