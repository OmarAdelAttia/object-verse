import { Fragment } from 'react';

/**
 * After an opening parenthesis that something follows, and before the dot of a member. A dot
 * between digits, as in `0.5`, is no member.
 */
const BREAKS = /(?<=\()(?!\))|(?<=[\w)\]])(?=\.[A-Za-z_$])/;

/**
 * Code that may wrap where a reader expects it, such as `class InstantTransfer(` and
 * `BankTransfer)` on two lines, or `motorcycle` and `.accelerate()`, rather than inside a name.
 * The browser breaks there only when the code does not fit on its line, as with large text on a
 * phone, so code that fits looks the same.
 */
export function BreakableCode({ code }: { readonly code: string }) {
  return code.split(BREAKS).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}
