import { NAMES } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import { StateTable, type InspectedObject } from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { formatList, useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { changeOf, type LabelName } from './memoryPicture.ts';
import styles from './MemoryState.module.scss';
import { useMemorySession } from './session.ts';

/**
 * Two tables, because names and objects are two different things. The first lists every name of
 * every frame and the sample it points to, the newest frame first, as on the stage. The second
 * lists the samples with their readings. A sample has no field for its names, because it does not
 * know them. Developers read the names, values and identities as the code writes them.
 */
export function MemoryState() {
  const locale = useLocale();
  const { t } = useTranslation('names-and-objects', { lng: locale });
  const { t: tUi } = useTranslation();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const step = useMemorySession((session) => session.timeline.current);
  const { state } = step;
  const change = changeOf(step);
  const number = numberFormat(locale);

  const rows: readonly { frame: 'program' | 'measure'; name: LabelName; sample: number | null }[] =
    [
      ...(state.measuring
        ? [{ frame: 'measure' as const, name: 'sample' as const, sample: state.measuring.sample }]
        : []),
      ...NAMES.map((name) => ({ frame: 'program' as const, name, sample: state.names[name] })),
    ];
  const frameName = (frame: 'program' | 'measure') =>
    frame === 'program'
      ? t(isDeveloper ? 'state.programFrameCode' : 'state.programFrame')
      : t(isDeveloper ? 'state.measureFrameCode' : 'state.measureFrame', {
          measure: adapter.member('measure'),
        });
  const target = (sample: number | null) => {
    if (sample === null) return isDeveloper ? adapter.syntax.nothing : t('stage.noJar');
    return isDeveloper
      ? tUi('workbench.identityValue', { serial: sample })
      : t('stage.jar', { number: number(sample) });
  };

  const samples: InspectedObject[] = state.samples.map((sample) => ({
    id: String(sample.id),
    name: isDeveloper ? 'Sample' : t('stage.jar', { number: number(sample.id) }),
    identity: tUi('workbench.identityValue', { serial: sample.id }),
    values: [
      {
        text: isDeveloper
          ? `[${sample.readings.join(', ')}]`
          : sample.readings.length > 0
            ? formatList(locale, sample.readings.map(number))
            : t('state.none'),
        isChanged: change.added?.sample === sample.id,
      },
    ],
  }));

  return (
    <div className={styles.panel}>
      <table className={styles.table}>
        <caption className={styles.caption}>
          {t(isDeveloper ? 'state.namesCaptionCode' : 'state.namesCaption')}
        </caption>
        <thead>
          <tr>
            <th scope="col">{t(isDeveloper ? 'state.frameCode' : 'state.frame')}</th>
            <th scope="col">{t(isDeveloper ? 'state.nameCode' : 'state.name')}</th>
            <th scope="col">{t('state.pointsTo')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ frame, name, sample }) => {
            const isChanged = change.pointed === name;
            const isCode = isDeveloper && sample === null;
            return (
              <tr key={`${frame} ${name}`}>
                <td>
                  {isDeveloper ? <code dir="ltr">{frameName(frame)}</code> : frameName(frame)}
                </td>
                <th scope="row">
                  {isDeveloper ? (
                    <code dir="ltr">{name === 'sample' ? name : adapter.identifier(name)}</code>
                  ) : (
                    t(`names.${name}`)
                  )}
                </th>
                <td data-changed={isChanged || undefined}>
                  {isCode ? <code dir="ltr">{target(sample)}</code> : <bdi>{target(sample)}</bdi>}
                  {isChanged && (
                    <span className="visuallyHidden"> ({tUi('workbench.changed')})</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <StateTable
        caption={t('state.samplesCaption')}
        emptyNote={t('state.empty')}
        asCode={isDeveloper}
        fields={[isDeveloper ? adapter.member('readings') : t('state.readings')]}
        objects={samples}
      />
    </div>
  );
}
