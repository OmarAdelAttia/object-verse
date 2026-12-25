export type Literal = string | number | boolean;

/**
 * One statement of a program, in no particular programming language. Simulations say what runs, and
 * language adapters know how to write it, so a new lesson and a new language never meet.
 *
 * Names are neutral, like `work-phone`. An adapter turns them into `work_phone` or `workPhone`.
 */
export type Statement =
  | {
      readonly kind: 'create';
      readonly name: string;
      readonly type: string;
      readonly values: readonly Literal[];
    }
  /**
   * Calls a method of an object. `isMissing` marks a method that the object does not offer to other
   * code, which each language refuses in its own way. An adapter says which way in a comment.
   */
  | {
      readonly kind: 'call';
      readonly name: string;
      readonly method: string;
      readonly values: readonly Literal[];
      readonly isMissing?: true;
    }
  /** Gives an object that exists already a second name. */
  | { readonly kind: 'alias'; readonly name: string; readonly sameAs: string }
  /**
   * Assigns a field of an object from outside. `isReadOnly` marks a field without a setter, which
   * each language refuses in its own way. An adapter says which way in a comment.
   */
  | {
      readonly kind: 'assign';
      readonly name: string;
      readonly field: string;
      readonly value: Literal;
      readonly isReadOnly?: true;
    }
  /** The program gives up its name for an object. */
  | { readonly kind: 'forget'; readonly name: string }
  /**
   * Calls a function of the program, such as `checkout(card, 18)`. Its arguments are objects of the
   * program, given by their names, followed by values.
   */
  | {
      readonly kind: 'function';
      readonly name: string;
      readonly objects: readonly string[];
      readonly values: readonly Literal[];
    };

/** What a program does in one step of a recording. */
export interface ExecutedCode {
  /** What the program wrote to make this step happen, usually one line. */
  readonly statements: readonly Statement[];
  /** The marked part of the class that runs, or `null` if no method does. */
  readonly region: string | null;
}

export const NO_CODE: ExecutedCode = { statements: [], region: null };
