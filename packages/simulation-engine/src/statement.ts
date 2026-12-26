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
      /** Objects of the program, by their names, handed over as one list, as in `Team([mia, sam])`. */
      readonly objects?: readonly string[];
      /** The name exists already, as after `empty`, so the program only points it to the new object. */
      readonly isAssignment?: true;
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
      /** Objects of the program, by their names, handed over before the values. */
      readonly objects?: readonly string[];
      readonly isMissing?: true;
    }
  /**
   * Gives an object that exists already a second name. A new name brings the type of its object,
   * because some languages, such as Java, declare it: `Phone workPhone = phoneA;`.
   */
  | {
      readonly kind: 'alias';
      readonly name: string;
      readonly sameAs: string;
      readonly type: string;
      readonly isAssignment?: undefined;
    }
  /**
   * With `isAssignment` the name exists already, as after `empty`, so the program only points it to
   * the object that `sameAs` points to.
   */
  | {
      readonly kind: 'alias';
      readonly name: string;
      readonly sameAs: string;
      readonly isAssignment: true;
    }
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
   * The name points to nothing from now on, as `house = None` does. The object loses this reference,
   * and one that nothing else reaches can be removed by the language.
   */
  | { readonly kind: 'release'; readonly name: string }
  /** A name that points to nothing yet and may later point to an object of `type`. */
  | { readonly kind: 'empty'; readonly name: string; readonly type: string }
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
