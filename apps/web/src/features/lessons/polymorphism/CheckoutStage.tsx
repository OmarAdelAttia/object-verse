import {
  PAYMENT_BASE_OF,
  PAYMENT_CLASS_OF,
  PAYMENT_OBJECTS,
  PAYMENT_RULES,
  type PaymentAnswer,
  type PaymentObject,
  type PaymentStep,
} from '@objectverse/simulation-engine';
import {
  Banknote,
  Check,
  Clock,
  Coins,
  CreditCard,
  Landmark,
  Play,
  Receipt,
  Smartphone,
  Store,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { BreakableCode } from '@/components/BreakableCode.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import { atBeats } from '@/features/visualizer/beats.ts';
import { UnchangedTag } from '@/features/visualizer/UnchangedTag.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import {
  BEATS,
  baseCode,
  checkoutLine,
  payCode,
  paymentOf,
  type PayOutcome,
} from './checkoutPicture.ts';
import styles from './CheckoutStage.module.scss';
import { offersInstant, usePaymentSession } from './session.ts';

/** A sign for each way to pay, beside its name in words. */
export const PAYMENT_ICONS: Readonly<Record<PaymentObject, LucideIcon>> = {
  card: CreditCard,
  cash: Banknote,
  wallet: Smartphone,
  transfer: Landmark,
  instant: Zap,
};

/** A sign for each answer on the receipt. Every refusal has the same one, a cross. */
const ANSWER_ICONS: Readonly<Record<PaymentAnswer, LucideIcon>> = {
  approved: Check,
  change: Coins,
  paid: Check,
  pending: Clock,
  arrived: Zap,
  declined: X,
  short: X,
  low: X,
  refused: X,
};

/**
 * The checkout above, and below it every way to pay that the shop takes, one row each, as on the
 * checkout page of a shop. A payment plays once and ends by itself in under two seconds, so nothing
 * needs a pause button. Each step draws the stage anew, which starts its movement from the beginning.
 */
export function CheckoutStage() {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const step = usePaymentSession((session) => session.timeline.current);
  const isInstantOffered = usePaymentSession(offersInstant);
  const payment = paymentOf(step);
  const touched = step.outcome?.target ?? null;
  const added = step.outcome?.type === 'add' && step.outcome.status === 'accepted';

  return (
    <div
      key={step.index}
      className={styles.stage}
      data-developer={isDeveloper || undefined}
      style={atBeats(BEATS)}
    >
      <Checkout step={step} payment={payment} />
      <div className={styles.ledger}>
        {/* Headings for the eyes. Each row names its parts for screen readers itself. */}
        <p className={styles.columns} aria-hidden="true">
          <span>{t('tile.kicker')}</span>
          <span>
            {isDeveloper ? <code dir="ltr">{adapter.member('money')}</code> : t('tile.money')}
          </span>
          <span>{t('tile.pays')}</span>
        </p>
        <ul className={styles.ways}>
          {PAYMENT_OBJECTS.map((object) => {
            const snapshot = step.state[object];
            if (!snapshot) {
              return isInstantOffered ? (
                <li key={object} className={styles.place} data-object={object}>
                  <EmptyPlace object={object} />
                </li>
              ) : null;
            }
            return (
              <li key={object} className={styles.place} data-object={object}>
                <PaymentTile
                  object={object}
                  money={snapshot.money}
                  payment={payment?.target === object ? payment : null}
                  isNew={added && touched === object}
                  isUnchanged={touched !== null && touched !== object}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

interface CheckoutProps {
  readonly step: PaymentStep;
  readonly payment: PayOutcome | null;
}

/**
 * The checkout asks every way to pay for the bill with the same words, and it never asks what it
 * got. Only the receipt differs, because each way to pay answers in its own words.
 */
function Checkout({ step, payment }: CheckoutProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const label = useId();
  const bill = number(PAYMENT_RULES.bill);
  const isAdded = step.outcome?.type === 'add' && step.outcome.status === 'accepted';

  return (
    <div role="group" aria-labelledby={label} className={styles.checkout}>
      <div className={styles.till}>
        <p className={styles.tillHead}>
          <Store className={styles.tillIcon} size="1.25rem" aria-hidden="true" />
          <span id={label} className={styles.tillName}>
            {isDeveloper
              ? t('checkout.codeLabel', {
                  checkout: adapter.member('checkout'),
                  language: adapter.id,
                })
              : t('checkout.label')}
          </span>{' '}
          <span className={styles.bill}>
            {t('checkout.bill')} <strong className={styles.billValue}>{bill}</strong>
          </span>
        </p>
        <p className={styles.ask} data-asking={payment ? '' : undefined}>
          {isDeveloper ? (
            <Statement adapter={adapter}>{checkoutLine(adapter)}</Statement>
          ) : (
            t('checkout.asks', { bill })
          )}
        </p>
      </div>

      <div
        className={styles.receipt}
        data-printed={payment ? '' : undefined}
        data-refused={payment?.status === 'refused' || undefined}
      >
        <p className={styles.receiptHead}>
          <Receipt size="1rem" aria-hidden="true" />
          {t('checkout.receipt')}
        </p>
        {payment ? (
          <Answer payment={payment} />
        ) : (
          <p className={styles.receiptNote}>
            {isAdded ? t('checkout.added') : step.outcome ? null : t('checkout.nobody')}
          </p>
        )}
      </div>
    </div>
  );
}

/** What `pay` answered, in words, or as the value that the code returns. */
function Answer({ payment }: { readonly payment: PayOutcome }) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const Icon = ANSWER_ICONS[payment.answer];
  const handed = payment.handed ?? PAYMENT_RULES.bill;

  if (isDeveloper) {
    return (
      <p className={styles.answer}>
        <span className={styles.returnedLabel}>{t('checkout.returned')}</span>{' '}
        <code dir="ltr" className={styles.returned}>
          {adapter.literal(payment.returned)}
        </code>
      </p>
    );
  }
  return (
    <p className={styles.answer}>
      <Icon className={styles.answerIcon} size="1.125rem" aria-hidden="true" />
      <span className={styles.answerText}>
        {t(`answers.${payment.answer}`, {
          handed: number(handed),
          change: number(handed - PAYMENT_RULES.bill),
        })}
      </span>
    </p>
  );
}

interface PaymentTileProps {
  readonly object: PaymentObject;
  readonly money: number;
  /** The payment of this step, if the checkout asked this object. */
  readonly payment: PayOutcome | null;
  /** The object was added in this step. */
  readonly isNew: boolean;
  /** The latest request went to another object. */
  readonly isUnchanged: boolean;
}

/**
 * A way to pay: its kind, its money and the `pay` that its class writes. The instant transfer also
 * shows the `pay` of the bank transfer that it replaces, which never runs for it.
 */
function PaymentTile({ object, money, payment, isNew, isUnchanged }: PaymentTileProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const owner = PAYMENT_CLASS_OF[object];
  const base = PAYMENT_BASE_OF[owner];
  const Icon = PAYMENT_ICONS[object];
  const isRefused = payment?.status === 'refused';
  const swap = payment && payment.from !== payment.to ? payment : null;
  const relation = baseCode(adapter, owner);

  return (
    <div
      role="group"
      aria-label={isDeveloper ? t('tile.classLabel', { name: owner }) : t(`kinds.${object}`)}
      className={styles.tile}
      data-asked={payment ? '' : undefined}
      data-new={isNew || undefined}
    >
      <div className={styles.who}>
        <span className={styles.icon} aria-hidden="true">
          <Icon size="1.125rem" />
        </span>
        <p className={styles.title}>
          {isDeveloper ? (
            <>
              <code dir="ltr" className={styles.name}>
                {adapter.syntax.typedName(adapter.identifier(object), owner)}
              </code>
              {relation && (
                <>
                  {' '}
                  <code dir="ltr" className={styles.kindOf}>
                    <BreakableCode code={relation} />
                  </code>
                </>
              )}
            </>
          ) : (
            <>
              <span className={styles.name}>{t(`kinds.${object}`)}</span>
              {base && (
                <>
                  {' '}
                  <span className={styles.kindOf}>{t('tile.kindOf')}</span>
                </>
              )}
            </>
          )}
        </p>
      </div>

      <p className={styles.money}>
        <span className={styles.cellLabel}>
          {isDeveloper ? <code dir="ltr">{adapter.member('money')}</code> : t('tile.money')}
        </span>{' '}
        <span className={styles.amount}>
          {swap ? <Swap before={number(swap.from)} after={number(swap.to)} /> : number(money)}
        </span>
        {isRefused && (
          <>
            {' '}
            <span className={styles.short}>
              <X size="0.875rem" strokeWidth={3} aria-hidden="true" />
              <span className="visuallyHidden">{t('tile.mark.short')}</span>
            </span>
          </>
        )}
      </p>

      <div className={styles.pays}>
        <Method
          label={t('tile.pays')}
          ran={payment !== null}
          tag={base ? (isDeveloper ? t('tile.codeTag') : t('tile.tag')) : undefined}
        >
          {isDeveloper ? <code dir="ltr">{payCode(adapter, owner)}</code> : t(`tile.rule.${owner}`)}
        </Method>
        {base && (
          <Method label={t('tile.inherited')} isLabelShown isReplaced={payment !== null}>
            {isDeveloper ? <code dir="ltr">{payCode(adapter, base)}</code> : t(`tile.rule.${base}`)}
          </Method>
        )}
      </div>

      <p className={styles.marks}>
        {payment && <span className={styles.asked}>{t('tile.mark.asked')}</span>}
        {isNew && <span className={styles.new}>{t('tile.new')}</span>}
        {isUnchanged && <UnchangedTag />}
      </p>
    </div>
  );
}

interface MethodProps {
  readonly label: string;
  /** The column heading names the `pay` of the class itself, so only a wide row hides its label. */
  readonly isLabelShown?: boolean;
  /** The checkout called this `pay` in the latest step. */
  readonly ran?: boolean;
  /** The class of the object replaces this `pay`, so it did not run when the checkout called. */
  readonly isReplaced?: boolean;
  /** How the `pay` of a subclass relates to the one above it. */
  readonly tag?: string | undefined;
  readonly children: ReactNode;
}

function Method({
  label,
  isLabelShown = false,
  ran = false,
  isReplaced = false,
  tag,
  children,
}: MethodProps) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  return (
    <div className={styles.method}>
      {!isLabelShown && <p className={styles.cellLabel}>{label}</p>}
      <p
        className={styles.line}
        data-ran={ran || undefined}
        data-replaced={isReplaced || undefined}
      >
        {ran && (
          <span className={styles.badge} aria-hidden="true">
            <Play size="0.625rem" strokeWidth={3} fill="currentColor" />
          </span>
        )}
        {/* The body lays its parts out as flex items, so its spaces only part the words for screen
            readers. */}
        <span className={styles.body}>
          {isLabelShown && (
            <>
              <span className={styles.section}>{label}</span>{' '}
            </>
          )}
          {/* On the line of the label, before the rule that it crosses out. */}
          {isReplaced && (
            <>
              <span className={styles.replaced}>{t('tile.mark.replaced')}</span>{' '}
            </>
          )}
          <span className={styles.text}>
            {children}
            {ran && <span className="visuallyHidden"> ({t('tile.mark.ran')})</span>}
          </span>
          {tag && (
            <>
              {' '}
              <span className={styles.tag}>{tag}</span>
            </>
          )}
        </span>
      </p>
    </div>
  );
}

/** A new amount takes the place of the old one when the object shows the effect. */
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

/** The place of the instant transfer before the learner adds it. */
function EmptyPlace({ object }: { readonly object: PaymentObject }) {
  const { t } = useTranslation('polymorphism', { lng: useLocale() });
  const Icon = PAYMENT_ICONS[object];
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon size="1.125rem" />
      </span>
      <p className={styles.title}>
        <span className={styles.name}>{t(`kinds.${object}`)}</span>{' '}
        <span className={styles.kindOf}>{t('tile.notAdded')}</span>
      </p>
    </div>
  );
}
