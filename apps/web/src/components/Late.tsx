import { useEffect, useState, type ReactNode } from 'react';

/** Anything shorter would only flicker. */
const MOMENT_MS = 400;

/** Shows its content only when somebody has waited for a moment. */
export function Late({ children }: { readonly children: ReactNode }) {
  const [isLate, setIsLate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), MOMENT_MS);
    return () => clearTimeout(timer);
  }, []);

  return isLate && children;
}
