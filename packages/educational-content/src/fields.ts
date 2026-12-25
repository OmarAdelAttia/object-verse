import { z } from 'zod';
import { byLanguage } from './languages.ts';

/** The kinds of values that all content files share. */
export const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const text = z.string().trim().min(1);
export const paragraphs = z.array(text).min(1);

/** A text that is true in every programming language, or one text for each (ADR 0022). */
export const languageText = z.union([text, byLanguage(text)]);
export const languageParagraphs = z.array(languageText).min(1);
