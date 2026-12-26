/**
 * The code of one lesson in one programming language, from `codeExamplesPlugin` beside
 * `vite.config.ts`: the text of each file by its path in the folder of the lesson.
 */
declare module 'virtual:code-examples/*' {
  const files: Readonly<Record<string, string>>;
  export default files;
}
