import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { useMotionLevel } from '@/hooks/useMotionLevel.ts';

interface PauseMovementProps {
  /** Whether something moves by itself and does not stop within five seconds. */
  readonly isLively: boolean;
  readonly isPaused: boolean;
  readonly onChange: (isPaused: boolean) => void;
}

/** Stops movement that nobody asked for (WCAG 2.2.2). It appears only while there is some. */
export function PauseMovement({ isLively, isPaused, onChange }: PauseMovementProps) {
  const { t } = useTranslation();
  const canMove = useMotionLevel() === 'full';
  if (!canMove || !(isPaused || isLively)) return null;
  return (
    <Button size="small" variant="quiet" onClick={() => onChange(!isPaused)}>
      {isPaused ? t('workbench.resumeMotion') : t('workbench.pauseMotion')}
    </Button>
  );
}
