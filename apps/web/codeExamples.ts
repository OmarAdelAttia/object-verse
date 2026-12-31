import { readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import type { Plugin } from 'vite';

const PREFIX = 'virtual:code-examples/';
/** The zero byte keeps other plugins away from a virtual module, by a convention of Rollup. */
const RESOLVED = `\0${PREFIX}`;
const NAME = /^[a-z]+(?:-[a-z]+)*$/;
const CODE_FILE = /\.(?:py|ts|js|java|cs)$/;

/**
 * The module with the code of one lesson in one programming language: the text of each file, by
 * its path in the folder of the lesson, such as `python/car.py`, as the manifest names it. Java keeps
 * the classes of a lesson in the folder of their package, such as `java/cars/Car.java`, and C# in
 * the folder of their namespace, such as `csharp/Cars/Car.cs`.
 */
export function codeModule(
  folder: string,
  lesson: string,
  language: string,
  watch: (path: string) => void,
): string {
  if (!NAME.test(lesson) || !NAME.test(language)) {
    throw new Error(`No code examples for the lesson "${lesson}" in "${language}"`);
  }
  const directory = join(folder, lesson, language);
  const files: Record<string, string> = {};
  for (const name of readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter((file) => CODE_FILE.test(file))
    .sort()) {
    const path = join(directory, name);
    watch(path);
    files[`${language}/${name.split(sep).join('/')}`] = readFileSync(path, 'utf8');
  }
  return `export default ${JSON.stringify(files)};\n`;
}

/**
 * Offers the code of each lesson in each language as `virtual:code-examples/<lesson>/<language>`.
 * A lesson then fetches one small file for the chosen language, and not one for each class and
 * program. Rolldown would group such files only with a stub file for each of them.
 */
export function codeExamplesPlugin(folder: string): Plugin {
  return {
    name: 'objectverse:code-examples',
    resolveId: (id) => (id.startsWith(PREFIX) ? `\0${id}` : null),
    load(id) {
      if (!id.startsWith(RESOLVED)) return null;
      const [lesson = '', language = '', ...rest] = id.slice(RESOLVED.length).split('/');
      if (rest.length > 0) throw new Error(`No code examples for "${id.slice(1)}"`);
      return codeModule(folder, lesson, language, (path) => {
        this.addWatchFile(path);
      });
    },
  };
}
