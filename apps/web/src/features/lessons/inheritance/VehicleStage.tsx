import {
  BASE_OF,
  CLASS_OF,
  OWN_FIELDS,
  OWN_METHODS,
  VEHICLE_OBJECTS,
  WHEELS,
  type VehicleClass,
  type VehicleMethod,
} from '@objectverse/simulation-engine';
import { X } from 'lucide-react';
import { Fragment, useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { cx } from '@/components/cx.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { atBeats } from '@/features/visualizer/beats.ts';
import {
  classHeader,
  constructorCode,
  fieldCode,
  methodCode,
  methodKind,
  objectOf,
  traceOf,
  type Trace,
} from './familyPicture.ts';
import { useVehicleSession } from './session.ts';
import { VehicleBay } from './VehicleBay.tsx';
import styles from './VehicleStage.module.scss';

/**
 * The blueprints of the family above, and below each subclass the object built from it. A request
 * plays once and ends by itself, so nothing here needs a pause button. Each step draws the stage
 * anew, which starts its movement from the beginning.
 */
export function VehicleStage() {
  const step = useVehicleSession((session) => session.timeline.current);
  const trace = traceOf(step);
  const touched = step.outcome?.target ?? null;
  const climber = trace?.climbAt === null ? null : (trace?.object ?? null);
  const climbIndex = climber ? VEHICLE_OBJECTS.indexOf(climber) : -1;

  return (
    <div
      key={step.index}
      className={styles.stage}
      data-climb={climber ?? undefined}
      style={atBeats({ climb: trace?.climbAt })}
    >
      <ClassCard owner="Vehicle" trace={trace} className={styles.base} />
      <div className={styles.branches}>
        {VEHICLE_OBJECTS.map((object, index) => (
          <div
            key={object}
            className={styles.branch}
            // On a narrow stage, the line from Vehicle passes the blueprints above the one it
            // leads to.
            data-path={index === climbIndex ? 'end' : index < climbIndex ? 'through' : undefined}
          >
            <ClassCard owner={CLASS_OF[object]} trace={trace} />
            <VehicleBay
              object={object}
              step={step}
              trace={trace?.object === object ? trace : null}
              // An object that is not built yet has nothing that could change.
              isUnchanged={touched !== null && touched !== object && step.state[object] !== null}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

interface ClassCardProps {
  readonly owner: VehicleClass;
  readonly trace: Trace | null;
  readonly className?: string | undefined;
}

/**
 * A blueprint: what its class sets when an object is built, and the methods it writes itself. A
 * subclass shows only what it adds or changes, because everything else stays in Vehicle.
 */
function ClassCard({ owner, trace, className }: ClassCardProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const buildLabel = useId();
  const methodsLabel = useId();
  const base = BASE_OF[owner];
  const object = objectOf(owner);
  const look = trace?.looks.find((visit) => visit.owner === owner);
  const miss = trace?.misses.find((visit) => visit.owner === owner);
  const order = trace?.ran.findIndex((visit) => visit.owner === owner) ?? -1;
  const ran = trace && order >= 0 ? { order: order + 1, at: trace.ran[order]?.at ?? 0 } : null;
  const isBuild = trace?.method === null;
  const methods = OWN_METHODS[owner];
  const fields = OWN_FIELDS[owner];

  const tagOf = (method: VehicleMethod) => {
    if (!base) return undefined;
    const kind = methodKind(owner, method);
    return isDeveloper ? t(`card.codeTag.${kind}`) : t(`card.tag.${kind}`);
  };

  return (
    <div
      role="group"
      aria-label={
        isDeveloper ? t('card.classLabel', { name: owner }) : t('card.label', { name: owner })
      }
      className={cx(styles.card, className)}
      data-look={look ? '' : undefined}
      data-miss={miss ? '' : undefined}
      style={atBeats({ look: look?.at, miss: miss?.at })}
    >
      <div className={styles.head}>
        {isDeveloper ? (
          <code dir="ltr" className={styles.header}>
            {classHeader(adapter, owner)}
          </code>
        ) : (
          <p className={styles.title}>
            <span className={styles.kicker}>{t('card.blueprint')}</span>{' '}
            <span className={styles.name}>{owner}</span>
            {base && (
              <>
                {' '}
                <span className={styles.kindOf}>{t('card.kindOf', { base })}</span>
              </>
            )}
          </p>
        )}
        {miss && ' '}
        {miss && (
          <span className={styles.miss}>
            <X size="0.875rem" strokeWidth={3} aria-hidden="true" />
            {t('card.mark.miss')}
          </span>
        )}
      </div>

      <div className={styles.part}>
        <p id={buildLabel} className={styles.section}>
          {isDeveloper ? t('card.constructor') : t('card.whenBuilt')}
        </p>
        <ul aria-labelledby={buildLabel} className={styles.rows}>
          <Row mark={isBuild ? ran : null}>
            {isDeveloper ? (
              <>
                <code dir="ltr">
                  <Breakable code={constructorCode(adapter, owner)} />
                </code>
                {fields.length > 0 && (
                  <span className={styles.sets}>
                    {t('card.sets')}
                    {fields.map((field) => (
                      <Fragment key={field}>
                        {' '}
                        <code dir="ltr">{fieldCode(adapter, field)}</code>
                      </Fragment>
                    ))}
                  </span>
                )}
              </>
            ) : (
              t(
                `card.build.${owner}`,
                object ? { count: WHEELS[object], shown: number(WHEELS[object]) } : {},
              )
            )}
          </Row>
        </ul>
      </div>

      <div className={cx(styles.part, styles.methods)}>
        <p id={methodsLabel} className={styles.section}>
          {isDeveloper ? t('card.methods') : t('card.canDo')}
        </p>
        {methods.length === 0 ? (
          <p className={styles.nothing}>
            {isDeveloper ? t('card.noMethods') : t('card.nothingOwn')}
          </p>
        ) : (
          <ul aria-labelledby={methodsLabel} className={styles.rows}>
            {methods.map((method) => (
              <Row
                key={method}
                mark={!isBuild && trace?.method === method ? ran : null}
                {...(trace?.replaced === owner &&
                  trace.method === method && { replacedAt: trace.ran[0]?.at ?? 0 })}
                tag={tagOf(method)}
              >
                {isDeveloper ? (
                  <code dir="ltr">{methodCode(adapter, method)}</code>
                ) : (
                  t(`card.method.${method}`, { owner })
                )}
              </Row>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/**
 * Code that may break after each dot, such as `super().` and `__init__(4)` on two lines, rather
 * than anywhere when a narrow card has no room for it.
 */
function Breakable({ code }: { readonly code: string }) {
  return code.split(/(?<=\.)/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

interface RowProps {
  /** The order in which this method or constructor started, if it ran in the latest request. */
  readonly mark: { readonly order: number; readonly at: number } | null;
  /** The beat at which a subclass ran its own method of the same name instead of this one. */
  readonly replacedAt?: number;
  /** How a method of a subclass relates to the one above it. */
  readonly tag?: string | undefined;
  readonly children: ReactNode;
}

function Row({ mark, replacedAt, tag, children }: RowProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const number = useNumberFormat();
  return (
    <li
      className={styles.row}
      data-ran={mark?.order}
      data-replaced={replacedAt === undefined ? undefined : ''}
      style={atBeats({ ran: mark?.at, replaced: replacedAt })}
    >
      {mark && (
        <span className={styles.badge} aria-hidden="true">
          {number(mark.order)}
        </span>
      )}
      <span className={styles.body}>
        <span className={styles.text}>
          {children}
          {mark && (
            <span className="visuallyHidden">
              {' '}
              ({t(mark.order === 1 ? 'card.mark.first' : 'card.mark.second')})
            </span>
          )}
        </span>
        {tag && (
          <>
            {' '}
            <span className={styles.tag}>{tag}</span>
          </>
        )}
        {replacedAt !== undefined && (
          <>
            {' '}
            <span className={styles.replaced}>{t('card.mark.replaced')}</span>
          </>
        )}
      </span>
    </li>
  );
}
