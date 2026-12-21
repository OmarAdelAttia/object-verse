import type { LessonOutline } from '@objectverse/educational-content';
import { describe, expect, it } from 'vitest';
import outline from '@content/lessons/classes-and-objects/outline.json';
import { beginProgress, reviseProgress, type LessonProgress } from '@/domain/lessonProgress.ts';
import { stepsDone } from '@/domain/lessonSteps.ts';
import { LocalProgressRepository } from '@/services/progressRepository.ts';
import { JsonStorage, type KeyValueStore } from '@/services/storage.ts';
import { DEFAULT_PREFERENCES, decodePreferences } from '@/stores/preferences.ts';

const LESSON = 'classes-and-objects';
const KEY = `objectverse.progress.${LESSON}`;
const FIRST_KEY = `objectverse.lesson.${LESSON}`;
const fresh = beginProgress(outline as LessonOutline);

function storeWith(content?: unknown, key = KEY): KeyValueStore {
  const entries = new Map<string, string>();
  if (content !== undefined) {
    entries.set(key, typeof content === 'string' ? content : JSON.stringify(content));
  }
  return {
    getItem: (name) => entries.get(name) ?? null,
    setItem: (name, value) => entries.set(name, value),
  };
}

const repositoryOn = (store: KeyValueStore) => new LocalProgressRepository(new JsonStorage(store));
const load = (content?: unknown) => repositoryOn(storeWith(content)).load(LESSON);

describe('saved progress', () => {
  it('reads back what it wrote', () => {
    const repository = repositoryOn(storeWith());
    const progress: LessonProgress = {
      round: 2,
      completed: ['blueprint', 'predict'],
      tasks: ['start'],
      lastStep: 'code',
      commands: [{ type: 'manufacture' }, { type: 'start', carId: 'car-1' }],
      cursor: 1,
      prediction: 'stays-off',
      predictionRevealed: true,
      transfer: { shared: 'third' },
      quizAnswers: {},
      quizSubmitted: false,
      revisions: { position: 3, recording: 5, prediction: 2, transfer: 1, quiz: 0 },
    };
    expect(repository.save(LESSON, progress)).toBe(true);
    expect(JSON.stringify(repository.load(LESSON))).toBe(JSON.stringify(progress));
  });

  it.each([
    ['nothing was saved', undefined],
    ['the text is not JSON', '{oops'],
    ['the value is not an object', [1, 2]],
    ['a later version wrote it', { version: 3, commands: [] }],
  ])('starts fresh when %s', (_case, content) => {
    expect(load(content)).toBeNull();
  });

  it('replaces damaged parts by their defaults and keeps the others', () => {
    const saved = {
      version: 2,
      round: -1,
      commands: 'none',
      cursor: 1.5,
      quizAnswers: { 'equal-cars': 'no', broken: 7 },
      completed: ['blueprint', 4],
      tasks: 'start',
      revisions: { quiz: 2, recording: 'many' },
    };
    expect(load(saved)).toEqual({
      ...fresh,
      completed: ['blueprint'],
      lastStep: '',
      quizAnswers: { 'equal-cars': 'no' },
      revisions: { position: 0, recording: 0, prediction: 0, transfer: 0, quiz: 2 },
    });
  });

  it('keeps refused progress for as long as the page is open', () => {
    const entries = storeWith();
    let isFull = true;
    const store: KeyValueStore = {
      getItem: (key) => entries.getItem(key),
      setItem: (key, value) => {
        if (isFull) throw new DOMException('Full', 'QuotaExceededError');
        entries.setItem(key, value);
      },
    };
    const repository = repositoryOn(store);
    const tried = reviseProgress(fresh, { tasks: ['start'] });
    expect(repository.save(LESSON, tried)).toBe(false);
    expect(repository.load(LESSON)).toEqual(tried);
    expect(repositoryOn(store).load(LESSON)).toBeNull();

    isFull = false;
    expect(repository.save(LESSON, tried)).toBe(true);
    expect(repositoryOn(store).load(LESSON)).toEqual(tried);
  });

  it('keeps working when storage is full, blocked or missing', () => {
    const blocked: KeyValueStore = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    };
    expect(new JsonStorage(blocked).read('key')).toBeNull();
    expect(new JsonStorage(blocked).write('key', 1)).toBe(false);
    expect(new JsonStorage(null).read('key')).toBeNull();
    expect(new JsonStorage(null).write('key', 1)).toBe(false);
  });
});

describe('progress from another version of the app', () => {
  /** As version 0.1.0 wrote it. */
  const first = {
    version: 1,
    commands: [{ type: 'manufacture' }, { type: 'manufacture' }],
    cursor: 2,
    lastStep: 'experiment',
    readSteps: ['blueprint', 'experiment'],
    tasks: ['build-first', 'build-second'],
    prediction: 'starts-too',
    predictionRevealed: true,
    transfer: {},
    quizAnswers: { 'equal-cars': 'no' },
    quizSubmitted: false,
  };

  it('continues a lesson that was begun with the first version', () => {
    const progress = repositoryOn(storeWith(first, FIRST_KEY)).load(LESSON);
    expect(progress).toMatchObject({
      commands: first.commands,
      cursor: 2,
      lastStep: 'experiment',
      prediction: 'starts-too',
      quizAnswers: { 'equal-cars': 'no' },
    });
    // The experiment was left before its tasks were done, so it does not count as finished.
    expect(stepsDone(outline as LessonOutline, progress ?? fresh)).toEqual([
      'blueprint',
      'build',
      'predict',
    ]);
  });

  it('leaves the old entry alone, for tabs that still run the first version', () => {
    const store = storeWith(first, FIRST_KEY);
    const repository = repositoryOn(store);
    repository.save(LESSON, fresh);
    expect(JSON.parse(store.getItem(FIRST_KEY) ?? '')).toEqual(first);
    expect(repository.load(LESSON)).toEqual(fresh);
  });

  it('never overwrites what a later version has saved', () => {
    const later = { version: 3, commands: [], somethingNew: true };
    const store = storeWith(later);
    const repository = repositoryOn(store);
    expect(repository.save(LESSON, fresh)).toBe(false);
    expect(JSON.parse(store.getItem(KEY) ?? '')).toEqual(later);
    expect(repository.load(LESSON)).toEqual(fresh);
  });
});

describe('saved preferences', () => {
  it('replaces unknown values by defaults and keeps the valid ones', () => {
    expect(
      decodePreferences({ theme: 'dark', motion: 'wild', textSize: 4, locale: 'fr', mode: null }),
    ).toEqual({ ...DEFAULT_PREFERENCES, theme: 'dark' });
  });

  it.each([null, 'dark', [], 3])('uses the defaults for %j', (value) => {
    expect(decodePreferences(value)).toEqual(DEFAULT_PREFERENCES);
  });
});
