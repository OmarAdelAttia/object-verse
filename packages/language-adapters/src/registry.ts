import type { LanguageAdapter, ProgrammingLanguageId } from './language-adapter.ts';
import { pythonAdapter } from './python.ts';
import { typescriptAdapter } from './typescript.ts';

const ADAPTERS: Readonly<Record<ProgrammingLanguageId, LanguageAdapter>> = {
  python: pythonAdapter,
  typescript: typescriptAdapter,
};

export const PROGRAMMING_LANGUAGES: readonly LanguageAdapter[] = Object.values(ADAPTERS);

export const getLanguageAdapter = (id: ProgrammingLanguageId): LanguageAdapter => ADAPTERS[id];

export const isProgrammingLanguageId = (value: unknown): value is ProgrammingLanguageId =>
  typeof value === 'string' && Object.hasOwn(ADAPTERS, value);
