import { Check, Minus, X } from 'lucide-react';
import type { StepResult } from './coffeePicture.ts';

const ICONS = { pass: Check, fail: X, skip: Minus } as const;

/** Tells the result of a step by its shape, not only by its color. */
export function StepResultIcon({
  result,
  size,
}: {
  readonly result: StepResult;
  readonly size: string;
}) {
  const Icon = ICONS[result];
  return <Icon size={size} strokeWidth={3} aria-hidden="true" />;
}
