import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import type { ReactNode } from 'react';
import { useMotionLevel } from '@/hooks/useMotionLevel.ts';

/**
 * Connects the motion preference to the animation library for everything inside it. The features
 * arrive with the lesson that needs them. Loaded separately, they could fail to arrive, and every
 * object that fades in would stay invisible.
 */
export function MotionProvider({ children }: { readonly children: ReactNode }) {
  const level = useMotionLevel();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion={level === 'full' ? 'never' : 'always'}
        {...(level === 'off' && { transition: { duration: 0 } })}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
