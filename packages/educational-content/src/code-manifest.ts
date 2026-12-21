import { z } from 'zod';
import { id, text } from './fields.ts';

const inEachLanguage = <Item extends z.ZodType>(item: Item) =>
  z.strictObject({ python: item, typescript: item });

/** Lists the example programs of a lesson and what they print. The tests run every one of them. */
export const codeManifestSchema = z.strictObject({
  /** The class that the lesson explains part by part. */
  class: inEachLanguage(text),
  programs: z.array(
    z.strictObject({
      id,
      ...inEachLanguage(z.strictObject({ file: text, output: z.array(z.string()) })).shape,
    }),
  ),
});
export type CodeManifest = z.infer<typeof codeManifestSchema>;
