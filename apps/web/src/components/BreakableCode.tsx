import { Fragment } from 'react';

/**
 * After an opening parenthesis, and before the dot of a member. A short argument of up to four
 * characters stays with its call, as in `__init__(4)` and `withdraw(50)`, so that it never stands
 * alone on a line. A dot between digits, as in `0.5`, is no member.
 */
const BREAKS = /(?<=\()(?![^()]{0,4}\))|(?<=[\w)\]])(?=\.[A-Za-z_$])/;

/** Where code may wrap, as offsets into it, for code that is split into colored tokens. */
export const breaksIn = (code: string): ReadonlySet<number> =>
  new Set(Array.from(code.matchAll(new RegExp(BREAKS, 'g')), ({ index }) => index));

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
