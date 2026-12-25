import { BreakableCode } from './BreakableCode.tsx';
import styles from './InlineCode.module.scss';

/**
 * Code in a sentence, on a button or in a card, such as `account.withdraw(50)`. It reads from left
 * to right also on a page in Arabic. When it does not fit on its line, as with text twice the
 * usual size on a phone, it wraps at its brackets and dots first.
 */
export function InlineCode({ code }: { readonly code: string }) {
  return (
    <code dir="ltr" className={styles.code}>
      <BreakableCode code={code} />
    </code>
  );
}
