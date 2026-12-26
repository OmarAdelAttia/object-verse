import { z } from 'zod';
import { id, text } from './fields.ts';
import { byLanguage } from './languages.ts';

/**
 * Lists the example programs of a lesson and what they print, with a file for each offered
 * programming language. The tests run every one of them.
 */
export const codeManifestSchema = z.strictObject({
  /** The class that the lesson explains part by part. */
  class: byLanguage(text),
  programs: z.array(
    z.strictObject({
      id,
      ...byLanguage(z.strictObject({ file: text, output: z.array(z.string()) })).shape,
    }),
  ),
});
export type CodeManifest = z.infer<typeof codeManifestSchema>;
