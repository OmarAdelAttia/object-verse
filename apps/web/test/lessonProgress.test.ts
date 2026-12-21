import type { LessonOutline } from '@objectverse/educational-content';
import { describe, expect, it } from 'vitest';
import outline from '@content/lessons/classes-and-objects/outline.json';
import {
  beginAgain,
  beginProgress,
  mergeProgress,
  reviseProgress,
  type LessonProgress,
  type ProgressChange,
} from '@/domain/lessonProgress.ts';

const lesson = outline as LessonOutline;

/** Repeatable pseudo-random numbers (mulberry32), so that a failure can be reproduced. */
function dice(seed: number) {
  let state = seed;
  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return <Item>(items: readonly Item[]): Item => items[Math.floor(next() * items.length)]!;
}

const CHANGES: readonly ProgressChange[] = [
  { lastStep: 'code' },
  { lastStep: 'quiz' },
  { completed: ['blueprint'] },
  { completed: ['concepts', 'build'] },
  { tasks: ['start'] },
  { tasks: ['refused', 'accelerate'] },
  { commands: [{ type: 'manufacture' }], cursor: 1 },
  { commands: [{ type: 'manufacture' }, { type: 'manufacture' }], cursor: 2 },
  { commands: [], cursor: 0 },
  { cursor: 1 },
  { prediction: 'starts-too' },
  { prediction: 'stays-off', predictionRevealed: true },
  { transfer: { shared: 'third' } },
  { transfer: { shared: 'phone-a', independent: 'both' } },
  { quizAnswers: { 'equal-cars': 'no' } },
  { quizAnswers: { 'equal-cars': 'yes', alias: 'blue' }, quizSubmitted: true },
  { quizAnswers: {}, quizSubmitted: false },
];

/** Three tabs that have the same beginning and then go their own ways. */
function threeTabs(seed: number): [LessonProgress, LessonProgress, LessonProgress] {
  const choose = dice(seed);
  const live = (start: LessonProgress): LessonProgress =>
    Array.from({ length: choose([0, 1, 2, 5, 9]) }).reduce<LessonProgress>(
      (progress) =>
        choose([true, ...Array<boolean>(12).fill(false)])
          ? beginAgain(lesson, progress)
          : reviseProgress(progress, choose(CHANGES)),
      start,
    );
  const shared = live(beginProgress(lesson));
  return [live(shared), live(shared), live(shared)];
}

describe('progress of two tabs, merged', () => {
  const cases = Array.from({ length: 500 }, (_unused, seed) => threeTabs(seed));
  // The text is what ends up in the storage. Tabs stop answering each other once it is the same.
  const textOf = (progress: LessonProgress) => JSON.stringify(progress);

  it('is the same whoever merges', () => {
    for (const [one, other] of cases) {
      expect(textOf(mergeProgress(one, other))).toBe(textOf(mergeProgress(other, one)));
    }
  });

  it('is the same in whatever order the news arrives', () => {
    for (const [a, b, c] of cases) {
      const left = mergeProgress(mergeProgress(a, b), c);
      expect(textOf(left)).toBe(textOf(mergeProgress(a, mergeProgress(b, c))));
    }
  });

  it('changes nothing the second time', () => {
    for (const [one, other] of cases) {
      const merged = mergeProgress(one, other);
      expect(textOf(mergeProgress(one, one))).toBe(textOf(one));
      expect(textOf(mergeProgress(merged, other))).toBe(textOf(merged));
    }
  });

  it('loses no finished step and no task of a round', () => {
    for (const [one, other] of cases) {
      const merged = mergeProgress(one, other);
      for (const tab of [one, other].filter(({ round }) => round === merged.round)) {
        expect(merged.completed).toEqual(expect.arrayContaining([...tab.completed]));
        expect(merged.tasks).toEqual(expect.arrayContaining([...tab.tasks]));
      }
    }
  });

  it('takes each part from the tab that changed it last', () => {
    const start = reviseProgress(beginProgress(lesson), { prediction: 'starts-too' });
    const quizTab = reviseProgress(start, { quizAnswers: { alias: 'blue' } });
    const replayTab = reviseProgress(start, { commands: [{ type: 'manufacture' }], cursor: 1 });
    expect(mergeProgress(quizTab, replayTab)).toMatchObject({
      prediction: 'starts-too',
      quizAnswers: { alias: 'blue' },
      commands: [{ type: 'manufacture' }],
      cursor: 1,
    });
  });

  it('lets a new start win over everything from before', () => {
    const finished = reviseProgress(beginProgress(lesson), {
      completed: ['quiz'],
      quizAnswers: { alias: 'blue' },
    });
    const later = reviseProgress(finished, { tasks: ['start'], lastStep: 'code' });
    const restarted = beginAgain(lesson, finished);
    expect(mergeProgress(later, restarted)).toBe(restarted);
  });
});

describe('a change', () => {
  it('returns the same progress if nothing is different', () => {
    const progress = reviseProgress(beginProgress(lesson), { tasks: ['start'], cursor: 0 });
    expect(reviseProgress(progress, { tasks: ['start'], lastStep: 'blueprint' })).toBe(progress);
  });

  it('counts only the parts that it touches', () => {
    const { revisions } = reviseProgress(beginProgress(lesson), {
      quizAnswers: { alias: 'blue' },
      prediction: null,
    });
    expect(revisions).toEqual({ position: 0, recording: 0, prediction: 0, transfer: 0, quiz: 1 });
  });
});
