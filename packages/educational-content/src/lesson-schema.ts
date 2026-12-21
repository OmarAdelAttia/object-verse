import { z } from 'zod';
import { id, paragraphs, text } from './fields.ts';

/**
 * The shape of a lesson file in `content/lessons/<lesson>/<locale>.json`.
 *
 * Texts may use two kinds of inline markup, `**important**` and `` `code` ``. Nothing else is
 * interpreted, so content can never inject markup into the page.
 */
export const REVIEW_STATUSES = [
  'draft',
  'technically-checked',
  'human-reviewed',
  'revision-required',
] as const;

const stepSchema = z.strictObject({
  navLabel: text,
  title: text,
  /** The same step told twice. Switching modes swaps the text and never the progress. */
  realLife: paragraphs,
  developer: paragraphs,
  tasks: z.array(z.strictObject({ id, label: text })).optional(),
});

const answerable = {
  question: text,
  options: z.array(z.strictObject({ id, label: text, feedback: text })).min(2),
  correct: id,
};
const isAnswerable = [
  ({ options, correct }: { options: { id: string }[]; correct: string }) =>
    options.some((option) => option.id === correct),
  { error: 'The correct answer has to be one of the options' },
] as const;

const predictionSchema = z
  .strictObject({
    ...answerable,
    /** The button that lets the event happen. */
    reveal: text,
  })
  .refine(...isAnswerable);

const transferPartSchema = z
  .strictObject({ id, title: text, intro: text.optional(), ...answerable })
  .refine(...isAnswerable);

/** Id of a verified program in the code-example manifest. */
const program = id;

const quizQuestionSchema = z
  .strictObject({ id, concept: id, program: program.optional(), ...answerable })
  .refine(...isAnswerable);

const conceptSchema = z.strictObject({
  id,
  term: text,
  /** The English technical term, shown beside a native one. Equal to `term` in English. */
  englishTerm: text,
  simple: text,
  formal: text,
  here: text,
  mixUp: text,
  sources: z.array(id).min(1),
});

export const lessonSchema = z.strictObject({
  schemaVersion: z.literal(2),
  id,
  locale: z.enum(['en', 'ar', 'fr', 'de', 'ja', 'zh-CN', 'zh-TW', 'es']),
  review: z.strictObject({
    content: z.enum(REVIEW_STATUSES),
    translation: z.enum(['original', 'ai-translated', 'human-reviewed']),
  }),
  title: text,
  question: text,
  summary: text,
  minutes: z.number().int().positive(),
  objectives: paragraphs,
  prerequisites: paragraphs,
  /** The texts of every step in `outline.json`, by id. */
  steps: z.record(id, stepSchema),
  workbench: z.strictObject({
    title: text,
    /** The button that removes everything the learner has done in the workbench. */
    clear: text,
    /** Shown instead of the program while no statement has run. */
    emptyProgram: text,
  }),
  prediction: predictionSchema,
  concepts: z.array(conceptSchema).min(1),
  /** Where the everyday comparison stops being true. */
  analogyLimits: z.strictObject({ intro: text, points: paragraphs }),
  code: z.strictObject({
    /** One explanation for each marked part of the class, in the order of the source. */
    parts: z.array(z.strictObject({ id, label: text, text })).min(1),
    example: z.strictObject({ program, intro: text }),
    pitfall: z.strictObject({
      title: text,
      intro: text,
      wrong: z.strictObject({ program, label: text }),
      right: z.strictObject({ program, label: text }),
      explanation: text,
    }),
  }),
  /** When the idea pays off and when something simpler does. */
  whenToUse: z.strictObject({
    title: text,
    gains: paragraphs,
    costs: paragraphs,
    use: paragraphs,
    avoid: paragraphs,
  }),
  transfer: z.strictObject({
    parts: z.array(transferPartSchema).min(1),
    /** What all parts have in common, shown after the last answer. */
    rule: text,
    program,
  }),
  quiz: z.array(quizQuestionSchema).min(1),
  /** Shown after a quiz without a mistake. */
  praise: text,
  interview: z.array(z.strictObject({ question: text, answer: text })).min(1),
  recap: paragraphs,
});

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonConcept = z.infer<typeof conceptSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
/** A question with a right answer and an explanation for each option. */
export type AnswerableQuestion = Pick<QuizQuestion, 'question' | 'options' | 'correct'>;

/** One row of the claim-to-source table required for every lesson. */
export const referenceSchema = z.strictObject({
  id,
  claim: text,
  organization: text,
  title: text,
  version: text,
  section: text,
  url: z.url(),
  accessed: z.iso.date(),
  /** `confirmed`: the passage was opened and read. `unconfirmed`: it could not be opened yet. */
  check: z.enum(['confirmed', 'unconfirmed']),
  reviewer: text,
  status: z.enum(REVIEW_STATUSES),
});
export type Reference = z.infer<typeof referenceSchema>;
