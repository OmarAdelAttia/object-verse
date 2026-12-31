import { csharpAdapter } from './csharp.ts';
import type { LanguageAdapter, ProgrammingLanguageId } from './language-adapter.ts';
import { javaAdapter } from './java.ts';
import { javascriptAdapter } from './javascript.ts';
import { pythonAdapter } from './python.ts';
import { typescriptAdapter } from './typescript.ts';

const ADAPTERS: Readonly<Record<ProgrammingLanguageId, LanguageAdapter>> = {
  python: pythonAdapter,
  typescript: typescriptAdapter,
  javascript: javascriptAdapter,
  java: javaAdapter,
  csharp: csharpAdapter,
};

export const PROGRAMMING_LANGUAGES: readonly LanguageAdapter[] = Object.values(ADAPTERS);

/** The offered languages, in the order of the switch. Content has a text for each (ADR 0022). */
export const PROGRAMMING_LANGUAGE_IDS = Object.keys(ADAPTERS) as readonly ProgrammingLanguageId[];

export const getLanguageAdapter = (id: ProgrammingLanguageId): LanguageAdapter => ADAPTERS[id];

export const isProgrammingLanguageId = (value: unknown): value is ProgrammingLanguageId =>
  typeof value === 'string' && Object.hasOwn(ADAPTERS, value);
