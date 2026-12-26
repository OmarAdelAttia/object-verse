import {
  CLASS_OF,
  VEHICLE_RULES,
  type VehicleObject,
  type VehicleStep,
} from '@objectverse/simulation-engine';
import { Gauge, PackageX, X } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { atBeats } from '@/features/visualizer/beats.ts';
import { methodCode, type Trace } from './familyPicture.ts';
import styles from './VehicleBay.module.scss';
import { VehiclePicture } from './VehiclePicture.tsx';

interface VehicleBayProps {
  readonly object: VehicleObject;
  readonly step: VehicleStep;
  /** The way of the latest request, if it went to this object. */
  readonly trace: Trace | null;
  /** The latest request went to another object. */
  readonly isUnchanged: boolean;
}

/**
 * The object built from a subclass, below its blueprint: a drawing, its fields in words, and what
 * the latest request did to it. Everything that the request shows waits for the beat at which the
 * blueprints above have found the method.
 */
export function VehicleBay({ object, step, trace, isUnchanged }: VehicleBayProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const name = useId();
  const vehicle = step.state[object];
  const outcome = trace && step.outcome?.type !== 'build' ? step.outcome : null;
  const accepted = outcome?.status === 'accepted' ? outcome : null;
  const change = accepted?.change ?? null;
  const refusal = outcome?.status === 'refused' ? outcome.reason : null;
  const swap = (field: 'speed' | 'cargo', words: (value: number) => string, value: number) =>
    change?.field === field && change.from !== change.to ? (
      <Swap before={words(change.from)} after={words(value)} />
    ) : (
      words(value)
    );

  return (
    <div
      role="group"
      aria-labelledby={name}
      className={styles.bay}
      data-object={object}
      style={atBeats({ effect: trace?.effectAt })}
    >
      <div className={styles.plate}>
        <span id={name} className={styles.name}>
          {isDeveloper ? (
            <code dir="ltr">
              {adapter.syntax.typedName(adapter.identifier(object), CLASS_OF[object])}
            </code>
          ) : (
            t(`objects.${object}`)
          )}
        </span>
      </div>

      <div className={styles.scene}>
        {/* On the picture, where no sound of this object can be, so that the name keeps one line. */}
        {isUnchanged && (
          <span className={styles.unchanged}>
            <UnchangedTag />
          </span>
        )}
        <VehiclePicture
          object={object}
          vehicle={vehicle}
          isNew={trace?.method === null}
          change={change}
        />
        {accepted && accepted.sounds.length > 0 && (
          <ol className={styles.sounds}>
            {accepted.sounds.map(({ sound, owner }, index) => (
              <li
                key={owner}
                className={styles.sound}
                style={atBeats({ sound: (trace?.effectAt ?? 0) + index })}
              >
                <span className="visuallyHidden">{t('bay.said', { owner })} </span>
                <span className={styles.word} dir="ltr">
                  {sound}
                </span>
                <span className={styles.owner} aria-hidden="true">
                  {owner}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      {vehicle ? (
        <p className={styles.readouts} data-new={trace?.method === null || undefined}>
          <span>{t('bay.wheels', { count: vehicle.wheels, shown: number(vehicle.wheels) })}</span>{' '}
          <span>
            {swap('speed', (value) => t('bay.speed', { shown: number(value) }), vehicle.speed)}
          </span>
          {vehicle.cargo !== undefined && (
            <>
              {' '}
              <span data-late>
                {swap(
                  'cargo',
                  (value) =>
                    t('bay.cargo', {
                      shown: number(value),
                      capacity: number(VEHICLE_RULES.capacity),
                    }),
                  vehicle.cargo,
                )}
              </span>
            </>
          )}
        </p>
      ) : (
        <p className={styles.notBuilt}>{t('bay.notBuilt')}</p>
      )}

      <div className={styles.notes}>
        {refusal === 'no-such-method' && outcome && (
          <Note kind="missing" icon={<X size="0.875rem" strokeWidth={3} aria-hidden="true" />}>
            <span className={styles.crossed}>
              {isDeveloper ? (
                <code dir="ltr">{methodCode(adapter, outcome.type)}</code>
              ) : (
                t(`controls.${outcome.type}`)
              )}
            </span>{' '}
            {t('bay.noMethod')}
          </Note>
        )}
        {refusal === 'full' && (
          <Note kind="full" icon={<PackageX size="0.875rem" aria-hidden="true" />}>
            {t('bay.full')}
          </Note>
        )}
        {change?.field === 'speed' &&
          change.from === change.to &&
          change.to === VEHICLE_RULES.topSpeed && (
            <Note kind="top" icon={<Gauge size="0.875rem" aria-hidden="true" />}>
              {t('bay.topSpeed')}
            </Note>
          )}
      </div>
    </div>
  );
}

/** A new value takes the place of the old one when the object shows the effect. */
function Swap({ before, after }: { readonly before: string; readonly after: string }) {
  return (
    <span className={styles.swap}>
      <span className={styles.before} aria-hidden="true">
        {before}
      </span>
      <span className={styles.after}>{after}</span>
    </span>
  );
}

interface NoteProps {
  readonly kind: 'missing' | 'full' | 'top';
  readonly icon: ReactNode;
  readonly children: ReactNode;
}

/** What the latest request could not do, or did not change, shown by a sign and in words. */
function Note({ kind, icon, children }: NoteProps) {
  return (
    <p className={styles.note} data-kind={kind}>
      {icon}
      {children}
    </p>
  );
}
