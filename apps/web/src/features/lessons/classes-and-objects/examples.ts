import manifest from '@content/code-examples/classes-and-objects/manifest.json';
import { createCodeExamples } from '@/features/code/createCodeExamples.ts';

/** The code of the lesson. Only that of the chosen language is fetched. */
export const examples = createCodeExamples(manifest, {
  python: () => import('virtual:code-examples/classes-and-objects/python'),
  typescript: () => import('virtual:code-examples/classes-and-objects/typescript'),
  javascript: () => import('virtual:code-examples/classes-and-objects/javascript'),
  java: () => import('virtual:code-examples/classes-and-objects/java'),
  csharp: () => import('virtual:code-examples/classes-and-objects/csharp'),
});
