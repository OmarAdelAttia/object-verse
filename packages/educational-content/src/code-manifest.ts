import { z } from 'zod';
import { id, text } from './fields.ts';
import { byLanguage } from './languages.ts';

/** A program that runs, with what it printed when the tests ran it. */
const program = z.strictObject({ file: text, output: z.array(z.string()) });

/**
 * A program that the compiler refuses, as a lesson shows on purpose, with the message of the
 * compiler: its lines without the file and the line number, which belong to the whole file and not
 * to the part that the lesson shows (ADR 0026).
 */
const refusedProgram = z.strictObject({ file: text, compilerError: z.array(z.string()).min(1) });

/** A name as the texts of a lesson write it in code, such as `pay` or `PaymentMethod`. */
const neutralMember = z.string().regex(/^[a-z]+(?:-[a-z]+)*$/);
const typeName = z.string().regex(/^[A-Z][A-Za-z]*$/);

/**
 * Lists the example programs of a lesson and what they print, with a file for each offered
 * programming language. The tests run every one of them.
 */
export const codeManifestSchema = z.strictObject({
  /**
   * The names that the texts of the lesson write as code and that languages spell apart, such as
   * `pay`, which C# writes `Pay`. A text spells them as TypeScript does, and the page spells them
   * for the chosen language.
   */
  names: z.strictObject({
    members: z.array(neutralMember),
    interfaces: z.array(typeName),
  }),
  /**
   * The class that the lesson explains part by part. Java writes each class in a file of its own,
   * so its classes are a list of files, in the order of the parts.
   */
  class: byLanguage(z.union([text, z.array(text).min(2)])),
  programs: z.array(
    z.strictObject({ id, ...byLanguage(z.union([program, refusedProgram])).shape }),
  ),
});
export type CodeManifest = z.infer<typeof codeManifestSchema>;
