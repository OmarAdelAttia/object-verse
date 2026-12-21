import { z } from 'zod';
import { id } from './fields.ts';

const ids = z.array(id).min(1);

/**
 * The kind of a step decides how the page looks and when the step is done.
 *
 * - `workbench`: the learner uses the simulation. Done when every task is, or after reading if
 *   there is none.
 * - `predict`: the learner commits to an answer before the simulation shows it.
 * - `replay`: the learner moves through the recording of everything that has happened so far.
 * - `transfer`: the same idea in another situation, with questions that all need an answer.
 */
const stepOutlineSchema = z.discriminatedUnion('kind', [
  z.strictObject({ id, kind: z.literal('workbench'), tasks: ids.optional() }),
  z.strictObject({ id, kind: z.literal('replay'), tasks: ids }),
  z.strictObject({ id, kind: z.literal('transfer'), questions: ids }),
  z.strictObject({ id, kind: z.enum(['predict', 'concepts', 'code', 'quiz']) }),
]);

/**
 * The part of a lesson that does not depend on a language: its steps in teaching order. It is
 * stored once, in `content/lessons/<lesson>/outline.json`, and is small enough for pages that show
 * the progress of many lessons.
 */
export const outlineSchema = z.strictObject({ id, steps: z.array(stepOutlineSchema).min(1) });

export type LessonOutline = z.infer<typeof outlineSchema>;
export type StepOutline = LessonOutline['steps'][number];
export type StepKind = StepOutline['kind'];
