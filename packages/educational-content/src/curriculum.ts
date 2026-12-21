import { z } from 'zod';
import { id, text } from './fields.ts';

export const curriculumSchema = z.array(
  z.strictObject({
    id,
    /** Roadmap phase in which the module is built. */
    phase: z.number().int().min(1).max(9),
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    requires: z.array(id),
    /** The lessons that learners can open, in teaching order. A module without any is planned. */
    lessons: z.array(id),
  }),
);
export type CurriculumModule = z.infer<typeof curriculumSchema>[number];

export const curriculumTextSchema = z.record(
  id,
  z.strictObject({
    title: text,
    summary: text,
    /** Titles of the lessons, by id. They let a page link to a lesson without loading it. */
    lessons: z.record(id, text).optional(),
  }),
);
export type CurriculumText = z.infer<typeof curriculumTextSchema>;
