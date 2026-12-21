import { useCallback, useEffect, useRef, type RefCallback } from 'react';
import { useIsWide } from './useMediaQuery.ts';
import { useMotionLevel } from './useMotionLevel.ts';

type ContinueAt = (element: HTMLElement | null) => void;

/**
 * Takes the reader to an element by giving it the focus. On small screens it also moves to the top
 * of the window, so that what follows can be seen too, such as the cars below an explanation.
 */
export function useContinueAt(): ContinueAt {
  const isWide = useIsWide();
  const behavior = useMotionLevel() === 'full' ? 'smooth' : 'auto';
  return useCallback(
    (element) => {
      element?.focus({ preventScroll: !isWide });
      if (!isWide) element?.scrollIntoView({ block: 'start', behavior });
    },
    [isWide, behavior],
  );
}

/**
 * For a control that is replaced by its own result. When `value` changes, the reader continues at
 * the element with the returned ref. Without this the browser drops the focus, and everyone who
 * uses a keyboard or a screen reader starts again at the top of the page.
 */
export function useContinueOnChange(value: unknown): RefCallback<HTMLElement> {
  const continueAt = useContinueAt();
  const target = useRef<HTMLElement>(null);
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    continueAt(target.current);
  }, [value, continueAt]);

  return useCallback((element) => {
    target.current = element;
  }, []);
}
