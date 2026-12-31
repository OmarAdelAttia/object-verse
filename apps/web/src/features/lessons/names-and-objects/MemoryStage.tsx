import { NAMES, type Sample } from '@objectverse/simulation-engine';
import { ArrowRight } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLayer, type Arrow } from '@/features/visualizer/ArrowLayer.tsx';
import { atBeats } from '@/features/visualizer/beats.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { changeOf, type LabelName, type MemoryChange } from './memoryPicture.ts';
import styles from './MemoryStage.module.scss';
import { useMemorySession } from './session.ts';

/** Where the arrow of a name starts, and the jar it points to. */
const nameAnchor = (name: LabelName) => `name:${name}`;
const jarAnchor = (sample: number) => `jar:${sample}`;

/**
 * The boards of labels as a call stack, with the newest on top, and the shelf of jars as the heap.
 * Every label says in words which jar it points to, and an arrow draws the same. A jar does not
 * know its labels, so it lists none. A change plays once in beats and ends by itself: at 0 the
 * request starts, at 1 a moved arrow is drawn or a reading arrives, and at 2 a jar that nothing
 * reaches any more fades. Each step draws the stage anew, which starts its movement from the
 * beginning. A jar or a board that just went is drawn once more for its exit, hidden from screen
 * readers, because the caption says what happened.
 */
export function MemoryStage() {
  const locale = useLocale();
  const { t } = useTranslation('names-and-objects', { lng: locale });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const step = useMemorySession((session) => session.timeline.current);
  const change = changeOf(step);
  const { names, measuring, samples } = step.state;
  const stack = useId();
  const heap = useId();
  // Every part of the picture counts from the same request, the labels as well as the jars. The
  // reading of a measurement arrives after the arrow of its parameter is drawn.
  const beats = atBeats({ reading: change.type === 'call' ? 2 : 1 });

  const arrows: Arrow[] = NAMES.flatMap((name) => {
    const sample = names[name];
    return sample === null
      ? []
      : [
          {
            id: name,
            from: nameAnchor(name),
            to: jarAnchor(sample),
            isNew: change.pointed === name,
            beat: 1,
          },
        ];
  });
  if (measuring) {
    arrows.push({
      id: 'sample',
      from: nameAnchor('sample'),
      to: jarAnchor(measuring.sample),
      isNew: change.pointed === 'sample',
      beat: 1,
    });
  }
  // A jar that just lost its last label keeps its place on the shelf while it fades.
  const shelf = [
    ...samples.map((sample) => ({ sample, isLeaving: false })),
    ...change.released.map((sample) => ({ sample, isLeaving: true })),
  ].sort((a, b) => a.sample.id - b.sample.id);

  return (
    <div
      key={step.index}
      className={styles.stage}
      style={beats}
      data-developer={isDeveloper || undefined}
    >
      <div className={styles.layout}>
        <div role="group" aria-labelledby={stack} className={styles.stack}>
          <p id={stack} className={styles.columnName}>
            {isDeveloper ? t('stage.callStack') : t('stage.boards')}
          </p>
          <div className={styles.frames}>
            {measuring && (
              <Board
                kind="measure"
                rows={[{ name: 'sample', sample: measuring.sample }]}
                change={change}
                isNew={change.type === 'call'}
              />
            )}
            {change.returned !== null && (
              <div className={styles.leaving} aria-hidden="true">
                <Board
                  kind="measure"
                  rows={[{ name: 'sample', sample: change.returned }]}
                  change={change}
                  isNew={false}
                  isGone
                />
              </div>
            )}
            <Board
              kind="program"
              rows={NAMES.map((name) => ({ name, sample: names[name] }))}
              change={change}
              isNew={false}
              isWaiting={measuring !== null}
            />
          </div>
        </div>

        <div role="group" aria-labelledby={heap} className={styles.heap}>
          <p id={heap} className={styles.columnName}>
            {isDeveloper ? t('stage.heap') : t('stage.shelf')}
          </p>
          {shelf.length > 0 && (
            <ul className={styles.jars}>
              {shelf.map(({ sample, isLeaving }) =>
                isLeaving ? (
                  <li key={sample.id} className={styles.leaving} aria-hidden="true">
                    <Jar sample={sample} change={change} isGone />
                    <span className={styles.unreachable}>
                      {isDeveloper ? t('stage.unreachableCode') : t('stage.unreachable')}
                    </span>
                  </li>
                ) : (
                  <li key={sample.id} className={styles.place}>
                    <Jar sample={sample} change={change} />
                  </li>
                ),
              )}
            </ul>
          )}
          {samples.length === 0 && (
            <p className={styles.empty} data-after-exit={change.released.length > 0 || undefined}>
              {isDeveloper ? t('stage.noSampleCode') : t('stage.noSample')}
            </p>
          )}
        </div>
      </div>

      <ArrowLayer arrows={arrows} revision={`${locale} ${adapter.id} ${isDeveloper}`} />
    </div>
  );
}

interface BoardProps {
  readonly kind: 'program' | 'measure';
  readonly rows: readonly { readonly name: LabelName; readonly sample: number | null }[];
  readonly change: MemoryChange;
  readonly isNew: boolean;
  /** The program waits on its board while `measure` runs on top of it. */
  readonly isWaiting?: boolean;
  /** Drawn for its exit only: its label has no arrow and is no anchor any more. */
  readonly isGone?: boolean;
}

/** A frame of the call stack: the board of the lab, or the board that a measurement brings. */
function Board({ kind, rows, change, isNew, isWaiting = false, isGone = false }: BoardProps) {
  const locale = useLocale();
  const { t } = useTranslation('names-and-objects', { lng: locale });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = numberFormat(locale);
  const heading = useId();
  const title =
    kind === 'program'
      ? t(isDeveloper ? 'stage.programFrameCode' : 'stage.programFrame')
      : t(isDeveloper ? 'stage.measureFrameCode' : 'stage.measureFrame', {
          measure: adapter.member('measure'),
        });

  return (
    <div
      role="group"
      aria-labelledby={heading}
      className={styles.board}
      data-kind={kind}
      data-new={isNew || undefined}
      data-waiting={isWaiting || undefined}
      data-refused={(isWaiting && change.waited) || undefined}
    >
      {/* The board is named by its title alone. That it waits is what the board says inside. */}
      <p className={styles.boardName}>
        <span id={heading}>{title}</span>
        {isWaiting && (
          <span className={styles.mark}>
            {isDeveloper
              ? t('stage.waitsCode', { measure: adapter.member('measure') })
              : t('stage.waits')}
          </span>
        )}
      </p>
      <ul className={styles.labels}>
        {rows.map(({ name, sample }) => (
          <li
            key={name}
            className={styles.label}
            {...(!isGone && { 'data-anchor': nameAnchor(name) })}
            data-empty={sample === null || undefined}
            data-refused={change.empty === name || undefined}
            data-sees={(name !== 'sample' && change.seenBy.includes(name)) || undefined}
          >
            <span className={styles.labelName}>
              {isDeveloper ? (
                <code dir="ltr">{name === 'sample' ? 'sample' : adapter.identifier(name)}</code>
              ) : (
                t(`names.${name}`)
              )}
            </span>{' '}
            <span className={styles.target}>
              <span className="visuallyHidden">{t('stage.pointsTo')} </span>
              <ArrowRight className={styles.pointer} size="0.875rem" aria-hidden="true" />
              {sample === null ? (
                isDeveloper ? (
                  <code dir="ltr">{adapter.syntax.nothing}</code>
                ) : (
                  t('stage.noJar')
                )
              ) : isDeveloper ? (
                <JarIdentity sample={sample} />
              ) : (
                t('stage.jar', { number: number(sample) })
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function JarIdentity({ sample }: { readonly sample: number }) {
  const { t } = useTranslation('ui', { lng: useLocale() });
  return <>{t('workbench.identityValue', { serial: sample })}</>;
}

interface JarProps {
  readonly sample: Sample;
  readonly change: MemoryChange;
  readonly isGone?: boolean;
}

/**
 * One sample in its jar, with its readings, named as its labels name it. It lists no label, because
 * it does not know them.
 */
function Jar({ sample, change, isGone = false }: JarProps) {
  const locale = useLocale();
  const { t } = useTranslation('names-and-objects', { lng: locale });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = numberFormat(locale);
  const name = useId();
  const added = change.added?.sample === sample.id ? change.added.index : null;

  return (
    <div
      role="group"
      aria-labelledby={name}
      className={styles.jar}
      {...(!isGone && { 'data-anchor': jarAnchor(sample.id) })}
      data-new={change.created === sample.id || undefined}
      data-changed={added !== null || undefined}
    >
      <p id={name} className={styles.jarName}>
        {isDeveloper ? (
          <>
            <JarIdentity sample={sample.id} /> <code dir="ltr">Sample</code>
          </>
        ) : (
          t('stage.jar', { number: number(sample.id) })
        )}
      </p>
      {isDeveloper ? (
        <code dir="ltr" className={styles.readingsCode}>
          {adapter.member('readings')}: [
          {sample.readings.map((reading, index) => (
            <span key={index} data-added={index === added || undefined}>
              {index > 0 && ', '}
              {reading}
            </span>
          ))}
          ]
        </code>
      ) : sample.readings.length > 0 ? (
        <ol className={styles.readings} aria-label={t('stage.readings')}>
          {sample.readings.map((reading, index) => (
            <li key={index} className={styles.reading} data-added={index === added || undefined}>
              {number(reading)}
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.noReadings}>{t('stage.noReadings')}</p>
      )}
    </div>
  );
}
