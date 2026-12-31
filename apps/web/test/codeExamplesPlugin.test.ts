import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { codeModule } from '../codeExamples.ts';

const FOLDER = join(import.meta.dirname, '../../../content/code-examples');

/** The files in a module that `codeModule` wrote. */
function filesIn(module: string): Record<string, string> {
  const json = /^export default (.*);\n$/s.exec(module)?.[1];
  if (json === undefined) throw new Error(`Not a module of code: ${module.slice(0, 40)}`);
  return JSON.parse(json) as Record<string, string>;
}

describe('the code of a lesson in one language, as the build offers it', () => {
  it('holds every file of the language by its path in the lesson, and watches each', () => {
    const watched: string[] = [];
    const files = filesIn(
      codeModule(FOLDER, 'names-and-objects', 'python', (path) => watched.push(path)),
    );
    expect(Object.keys(files)).toEqual([
      'python/backup_right.py',
      'python/backup_wrong.py',
      'python/documents.py',
      'python/lab.py',
      'python/quiz_alias.py',
      'python/sample.py',
    ]);
    expect(files['python/sample.py']).toContain('class Sample:');
    expect(watched).toEqual(
      Object.keys(files).map((file) => join(FOLDER, 'names-and-objects', file)),
    );
  });

  it('holds the classes of Java by the path of their package', () => {
    const files = filesIn(codeModule(FOLDER, 'names-and-objects', 'java', () => undefined));
    expect(Object.keys(files)).toEqual([
      'java/BackupRight.java',
      'java/BackupWrong.java',
      'java/Documents.java',
      'java/LabDay.java',
      'java/QuizAlias.java',
      'java/lab/Lab.java',
      'java/lab/Sample.java',
    ]);
    expect(files['java/lab/Sample.java']).toContain('public class Sample {');
  });

  it('holds the classes of C# by the path of their namespace', () => {
    const files = filesIn(codeModule(FOLDER, 'names-and-objects', 'csharp', () => undefined));
    expect(Object.keys(files)).toEqual([
      'csharp/BackupRight.cs',
      'csharp/BackupWrong.cs',
      'csharp/Documents.cs',
      'csharp/LabDay.cs',
      'csharp/Laboratory/Lab.cs',
      'csharp/Laboratory/Sample.cs',
      'csharp/QuizAlias.cs',
    ]);
    expect(files['csharp/Laboratory/Sample.cs']).toContain('public class Sample');
  });

  it('is what a lesson imports under the names of its folder and its language', async () => {
    const { default: files } = await import('virtual:code-examples/names-and-objects/typescript');
    expect(files['typescript/sample.ts']).toContain('class Sample {');
    expect(Object.keys(files).every((path) => path.startsWith('typescript/'))).toBe(true);
  });

  it.each([
    ['..', 'python'],
    ['names-and-objects', '..'],
    ['names-and-objects', '../../../..'],
    ['Names-And-Objects', 'python'],
    ['', 'python'],
  ])('reads nothing for the lesson "%s" in "%s"', (lesson, language) => {
    const watched: string[] = [];
    expect(() => codeModule(FOLDER, lesson, language, (path) => watched.push(path))).toThrow(
      `No code examples for the lesson "${lesson}" in "${language}"`,
    );
    expect(watched).toEqual([]);
  });

  it('refuses a name with more parts than a lesson and a language', async () => {
    await expect(import('virtual:code-examples/names-and-objects/python/sample')).rejects.toThrow(
      'No code examples for "virtual:code-examples/names-and-objects/python/sample"',
    );
  });
});
