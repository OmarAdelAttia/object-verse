import { mergeProgress, union, type LessonProgress } from '@/domain/lessonProgress.ts';
import { JsonStorage, isRecord, onChangeElsewhere } from './storage.ts';

/** Where progress is kept. Phase 6 adds an implementation that synchronizes with an account. */
export interface ProgressRepository {
  load(lessonId: string): LessonProgress | null;
  /** Returns whether the progress was really stored. */
  save(lessonId: string, progress: LessonProgress): boolean;
  /** Calls back when the progress may have been changed elsewhere, for example in another tab. */
  subscribe(lessonId: string, onChange: () => void): () => void;
}

const VERSION = 2;
const keyFor = (lessonId: string): string => `objectverse.progress.${lessonId}`;
/** Version 1 had a key of its own. A tab that still runs it can therefore not overwrite ours. */
const firstKeyFor = (lessonId: string): string => `objectverse.lesson.${lessonId}`;

export class LocalProgressRepository implements ProgressRepository {
  readonly #storage: JsonStorage;
  /** Progress that the browser refused to store. It lasts until the page is closed. */
  readonly #unsaved = new Map<string, LessonProgress>();

  constructor(storage: JsonStorage = JsonStorage.forBrowser()) {
    this.#storage = storage;
  }

  load(lessonId: string): LessonProgress | null {
    const stored =
      decode(this.#storage.read(keyFor(lessonId))) ??
      convert(this.#storage.read(firstKeyFor(lessonId)));
    const unsaved = this.#unsaved.get(lessonId);
    return stored && unsaved ? mergeProgress(stored, unsaved) : (stored ?? unsaved ?? null);
  }

  save(lessonId: string, progress: LessonProgress): boolean {
    const isSaved =
      !isFromLaterVersion(this.#storage.read(keyFor(lessonId))) &&
      this.#storage.write(keyFor(lessonId), { version: VERSION, ...progress });
    if (isSaved) this.#unsaved.delete(lessonId);
    else this.#unsaved.set(lessonId, progress);
    return isSaved;
  }

  subscribe(lessonId: string, onChange: () => void): () => void {
    return onChangeElsewhere(keyFor(lessonId), onChange);
  }
}

/** One for the whole app, so that every page sees the same progress. */
export const progressRepository = new LocalProgressRepository();

/** An old tab must not replace what a newer version of the app has written. */
const isFromLaterVersion = (value: unknown): boolean =>
  isRecord(value) && typeof value.version === 'number' && value.version > VERSION;

/**
 * Reads saved data defensively: unknown versions are ignored, and a damaged part falls back to its
 * default without discarding the rest. Whether the commands make sense is up to the simulation.
 */
function decode(value: unknown): LessonProgress | null {
  if (!isRecord(value) || value.version !== VERSION) return null;
  const revisions = isRecord(value.revisions) ? value.revisions : {};
  return {
    round: count(value.round),
    completed: union([], texts(value.completed)),
    tasks: union([], texts(value.tasks)),
    lastStep: typeof value.lastStep === 'string' ? value.lastStep : '',
    commands: Array.isArray(value.commands) ? value.commands : [],
    cursor: count(value.cursor),
    prediction: typeof value.prediction === 'string' ? value.prediction : null,
    predictionRevealed: value.predictionRevealed === true,
    transfer: answers(value.transfer),
    quizAnswers: answers(value.quizAnswers),
    quizSubmitted: value.quizSubmitted === true,
    revisions: {
      position: count(revisions.position),
      recording: count(revisions.recording),
      prediction: count(revisions.prediction),
      transfer: count(revisions.transfer),
      quiz: count(revisions.quiz),
    },
  };
}

/**
 * Version 1 knew one lesson and had no revisions. It noted every step that a learner had moved on
 * from, but only in these three is that the same as having finished it.
 */
const READING_STEPS_OF_VERSION_1 = ['blueprint', 'concepts', 'code'];

function convert(value: unknown): LessonProgress | null {
  if (!isRecord(value) || value.version !== 1) return null;
  const completed = texts(value.readSteps).filter((id) => READING_STEPS_OF_VERSION_1.includes(id));
  const revisions = { position: 1, recording: 1, prediction: 1, transfer: 1, quiz: 1 };
  return decode({ ...value, version: VERSION, completed, revisions });
}

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 0;

const isText = (value: unknown): value is string => typeof value === 'string';

const texts = (value: unknown): readonly string[] =>
  Array.isArray(value) ? value.filter(isText) : [];

const answers = (value: unknown): Readonly<Record<string, string>> =>
  isRecord(value)
    ? Object.fromEntries(
        Object.entries(value).filter((entry): entry is [string, string] => isText(entry[1])),
      )
    : {};
