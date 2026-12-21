import { z } from 'zod';

/** The kinds of values that all content files share. */
export const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
export const text = z.string().trim().min(1);
export const paragraphs = z.array(text).min(1);
