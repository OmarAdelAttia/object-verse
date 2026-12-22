import { useTranslation } from 'react-i18next';
import styles from './StateTable.module.scss';

/** One object and its state, as a column of the table. */
export interface InspectedObject {
  readonly id: string;
  readonly name: string;
  /** What tells it apart from an object with the same values. Shown together with the code. */
  readonly identity: string;
  /** One value for each field, in the same order. */
  readonly values: readonly InspectedValue[];
}

export interface InspectedValue {
  readonly text: string;
  readonly isChanged: boolean;
  /**
   * The object has no such field, as a car has no cargo bed. The text says so in words, also for
   * developers, because it is no value of the code.
   */
  readonly isAbsent?: boolean;
}

interface StateTableProps {
  readonly caption: string;
  readonly fields: readonly string[];
  readonly objects: readonly InspectedObject[];
  /** Shown while there is no object. */
  readonly emptyNote?: string;
  /** True if the names and values are written as in the source code. */
  readonly asCode: boolean;
}

/** The object inspector: one column per object, so equal and different values sit side by side. */
export function StateTable({ caption, fields, objects, emptyNote, asCode }: StateTableProps) {
  const { t } = useTranslation();
  if (objects.length === 0) return <p className={styles.empty}>{emptyNote}</p>;
  return (
    <div
      className={styles.scroller}
      // On a narrow screen with large text, two objects can already be too wide. Safari only lets
      // the keyboard scroll an area that can have the focus.
      {...(objects.length > 1 && { role: 'region', tabIndex: 0, 'aria-label': caption })}
    >
      <table className={styles.table} data-code={asCode || undefined}>
        <caption className="visuallyHidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t('workbench.field')}</th>
            {objects.map(({ id, name }) => (
              <th key={id} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {asCode && (
            <tr>
              <th scope="row">{t('workbench.identity')}</th>
              {objects.map(({ id, identity }) => (
                <td key={id}>{identity}</td>
              ))}
            </tr>
          )}
          {fields.map((field, row) => (
            <tr key={field}>
              <th scope="row">{asCode ? <code dir="ltr">{field}</code> : field}</th>
              {objects.map(({ id, values }) => {
                const { text, isChanged, isAbsent } = values[row] ?? { text: '', isChanged: false };
                return (
                  <td key={id} data-changed={isChanged || undefined}>
                    {isAbsent ? (
                      <span className={styles.absent}>{text}</span>
                    ) : asCode ? (
                      <code dir="ltr">{text}</code>
                    ) : (
                      <bdi>{text}</bdi>
                    )}
                    {isChanged && (
                      <span className="visuallyHidden"> ({t('workbench.changed')})</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
