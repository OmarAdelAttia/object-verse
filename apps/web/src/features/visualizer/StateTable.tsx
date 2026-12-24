import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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

/**
 * The object inspector: one column per object, so equal and different values sit side by side.
 * When the columns do not fit, as with three objects on a phone, each object gets a small table of
 * its own, one below the other, so that no value hides beyond the edge (WCAG 1.4.10).
 */
export function StateTable(props: StateTableProps) {
  if (props.objects.length === 0) return <p className={styles.empty}>{props.emptyNote}</p>;
  return <Inspector {...props} />;
}

function Inspector({ caption, fields, objects, asCode }: StateTableProps) {
  const { t } = useTranslation();
  // Another object, field, language or view can change the width, so the columns get a new try.
  const shape = JSON.stringify([asCode, fields, objects.map(({ id, name }) => [id, name])]);
  const [scrollerRef, isStacked] = useStacking(shape);
  const isGroup = objects.length > 1;
  const changed = t('workbench.changed');
  return (
    <div
      ref={scrollerRef}
      className={styles.scroller}
      data-layout={isStacked ? 'stacked' : 'columns'}
      // The tables of several objects belong together under the caption.
      {...(isGroup && { role: 'region', 'aria-label': caption })}
      // Columns that are too wide can be seen for a moment, until they are measured again. Safari
      // only lets the keyboard scroll an area that can have the focus.
      {...(isGroup && !isStacked && { tabIndex: 0 })}
    >
      {isStacked ? (
        objects.map((object) => (
          <table key={object.id} className={styles.table} data-code={asCode || undefined}>
            <caption className={styles.objectName}>{object.name}</caption>
            <tbody>
              {asCode && (
                <tr>
                  <th scope="row">{t('workbench.identity')}</th>
                  <td>{object.identity}</td>
                </tr>
              )}
              {fields.map((field, row) => (
                <tr key={field}>
                  <FieldName field={field} asCode={asCode} />
                  <ValueCell value={object.values[row]} asCode={asCode} changed={changed} />
                </tr>
              ))}
            </tbody>
          </table>
        ))
      ) : (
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
                <FieldName field={field} asCode={asCode} />
                {objects.map(({ id, values }) => (
                  <ValueCell key={id} value={values[row]} asCode={asCode} changed={changed} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function FieldName({ field, asCode }: { readonly field: string; readonly asCode: boolean }) {
  return <th scope="row">{asCode ? <code dir="ltr">{field}</code> : field}</th>;
}

interface ValueCellProps {
  readonly value: InspectedValue | undefined;
  readonly asCode: boolean;
  /** Read after a changed value, because the color and the marker are not seen by everyone. */
  readonly changed: string;
}

function ValueCell({ value, asCode, changed }: ValueCellProps) {
  const { text, isChanged, isAbsent } = value ?? { text: '', isChanged: false };
  return (
    <td data-changed={isChanged || undefined}>
      {isAbsent ? (
        <span className={styles.absent}>{text}</span>
      ) : asCode ? (
        <code dir="ltr">{text}</code>
      ) : (
        <bdi>{text}</bdi>
      )}
      {isChanged && <span className="visuallyHidden"> ({changed})</span>}
    </td>
  );
}

/**
 * Whether the columns are cut off. The space after the last value may be, because no value hides
 * there. So two objects stay side by side on a phone, as the cash box and the cash machine do. One
 * more pixel of rounding is no reason to change the layout either.
 */
function isTooWide(scroller: HTMLElement): boolean {
  // Only the columns have a header. The tables of single objects never need the answer.
  const lastHeader = scroller.querySelector('thead th:last-child') ?? scroller;
  // Without a layout, as in jsdom, there is no padding to read.
  const spare = parseFloat(getComputedStyle(lastHeader).paddingInlineEnd) || 0;
  return scroller.scrollWidth - scroller.clientWidth > spare + 1;
}

/**
 * Whether the objects need a table each. New columns are measured before the browser shows them,
 * and again whenever the room or the table changes size, as when a font arrives or a value grows.
 * The width that the columns needed is kept, so that they get another try once there is that much
 * room. A new shape tries them again at once.
 */
function useStacking(shape: string) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // The width that the columns needed when they did not fit, or null while they fit.
  const [needed, setNeeded] = useState<number | null>(null);
  const [measuredShape, setMeasuredShape] = useState(shape);
  if (measuredShape !== shape) {
    setMeasuredShape(shape);
    setNeeded(null);
  }
  const isStacked = needed !== null;

  useLayoutEffect(() => {
    const element = scrollerRef.current;
    if (!isStacked && element && isTooWide(element)) setNeeded(element.scrollWidth);
  }, [isStacked, shape]);

  useEffect(() => {
    const element = scrollerRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const tooWide = isTooWide(element);
      const { clientWidth: room, scrollWidth: content } = element;
      setNeeded((width) => {
        if (width === null) return tooWide ? content : null;
        return room >= width ? null : width;
      });
    });
    // The room changes with the window, and the columns with their content.
    for (const box of [element, ...element.children]) observer.observe(box);
    return () => observer.disconnect();
  }, [isStacked]);

  return [scrollerRef, isStacked] as const;
}
