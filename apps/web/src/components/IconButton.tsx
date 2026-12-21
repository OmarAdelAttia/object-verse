import type { LucideIcon } from 'lucide-react';
import styles from './IconButton.module.scss';

interface IconButtonProps {
  readonly icon: LucideIcon;
  /** The accessible name, also shown as a tooltip. */
  readonly label: string;
  readonly onClick: () => void;
  readonly isDisabled?: boolean;
}

/**
 * Uses `aria-disabled` so that a button keeps keyboard focus when its action becomes unavailable.
 * A natively disabled button would drop the focus back to the top of the page.
 */
export function IconButton({ icon: Icon, label, onClick, isDisabled = false }: IconButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
      aria-disabled={isDisabled}
      onClick={isDisabled ? undefined : onClick}
    >
      <Icon size="1.125rem" aria-hidden="true" />
    </button>
  );
}
