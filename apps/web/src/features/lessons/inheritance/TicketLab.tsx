import { withoutStatementEnd } from '@objectverse/language-adapters';
import {
  FARES,
  PRICE_RULE,
  TICKETS,
  TICKET_BASE,
  TICKET_CLASSES,
  priceCall,
  priceStatement,
  type Fare,
  type TicketKind,
} from '@objectverse/simulation-engine';
import { X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useNumberFormat } from '@/i18n/numbers.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './TicketLab.module.scss';
import { useTicketFare } from './ticketFare.ts';

/** What the learner did last: set the fare, or ask a ticket for its price. */
type Request = { readonly type: 'fare' } | { readonly type: 'ask'; readonly kind: TicketKind };

/** The tickets as a tree: each class with the classes that extend it below. */
const CHILDREN = (parent: TicketKind | null) =>
  TICKETS.filter((kind) => TICKET_BASE[kind] === parent);

/**
 * The tickets of a bus company. In the first part, learners change the fare in Ticket and see
 * which prices follow it. In the second part, they ask a ticket for its price and follow the call
 * up the tree, as in the vehicle family. Both parts show the one fare of `Ticket`. What the learner did
 * last belongs to each part.
 */
export function TicketLab({ part }: TransferPictureProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const fare = useTicketFare((lab) => lab.fare);
  const [last, setLast] = useState<Request | null>(null);
  const asked = last?.type === 'ask' ? last.kind : null;
  const call = asked ? priceCall(asked, fare) : null;

  return (
    <div className={styles.lab}>
      <div className={styles.scene}>
        <span className={styles.label}>{t('tickets.label')}</span>
        <Branch parent={null} fare={fare} call={call} />
        <Sentence fare={fare} last={last} part={part === 'fare' ? 'fare' : 'ask'} />
      </div>
      <div className={styles.caption}>
        {part === 'fare' ? (
          <div role="group" aria-label={t('tickets.fare')} className={styles.buttons}>
            <span className={styles.groupName} aria-hidden="true">
              {isDeveloper ? (
                <code dir="ltr">{`Ticket.${adapter.member('fare')} =`}</code>
              ) : (
                t('tickets.fare')
              )}
            </span>
            {FARES.map((value) => (
              <Button
                key={value}
                size="small"
                className={styles.choice}
                aria-pressed={fare === value}
                onClick={() => {
                  useTicketFare.getState().setFare(value);
                  setLast({ type: 'fare' });
                }}
              >
                {value}
              </Button>
            ))}
          </div>
        ) : (
          <div role="group" aria-label={t('tickets.ask')} className={styles.buttons}>
            <span className={styles.groupName} aria-hidden="true">
              {t('tickets.ask')}
            </span>
            {TICKETS.map((kind) => (
              <Button
                key={kind}
                size="small"
                className={styles.choice}
                aria-pressed={asked === kind}
                onClick={() => setLast({ type: 'ask', kind })}
              >
                {isDeveloper ? (
                  <InlineCode
                    code={withoutStatementEnd(adapter, adapter.write(priceStatement(kind)))}
                  />
                ) : (
                  t(`tickets.kind.${kind}`)
                )}
              </Button>
            ))}
          </div>
        )}
        {last && (
          <Statement adapter={adapter}>
            {last.type === 'fare'
              ? `Ticket.${adapter.member('fare')} = ${fare}${adapter.syntax.statementEnd}`
              : adapter.write(priceStatement(last.kind))}
          </Statement>
        )}
      </div>
    </div>
  );
}

interface BranchProps {
  readonly parent: TicketKind | null;
  readonly fare: Fare;
  readonly call: ReturnType<typeof priceCall> | null;
}

/** The classes that extend one class, each with its own subclasses below it. */
function Branch({ parent, fare, call }: BranchProps) {
  const children = CHILDREN(parent);
  if (children.length === 0) return null;
  return (
    <ul className={parent ? styles.subclasses : styles.tree}>
      {children.map((kind) => (
        <li key={kind} className={styles.item}>
          <TicketCard kind={kind} fare={fare} call={call} />
          <Branch parent={kind} fare={fare} call={call} />
        </li>
      ))}
    </ul>
  );
}

interface TicketCardProps {
  readonly kind: TicketKind;
  readonly fare: Fare;
  readonly call: ReturnType<typeof priceCall> | null;
}

function TicketCard({ kind, fare, call }: TicketCardProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const number = useNumberFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const order = call ? call.ran.indexOf(kind) : -1;
  const isMiss = call !== null && call.searched.includes(kind) && order < 0;
  const rule = PRICE_RULE[kind] ?? 'none';

  return (
    <div
      className={styles.ticket}
      data-ran={order >= 0 ? order + 1 : undefined}
      data-miss={isMiss || undefined}
    >
      <span className={styles.ticketName}>
        {isDeveloper ? <InlineCode code={TICKET_CLASSES[kind]} /> : t(`tickets.kind.${kind}`)}
      </span>{' '}
      <span className={styles.rule}>{t(`tickets.rule.${rule}`)}</span>{' '}
      <span className={styles.price}>
        <span className="visuallyHidden">{t('tickets.price')}: </span>
        {number(priceCall(kind, fare).price)}
      </span>
      {order >= 0 && ' '}
      {order >= 0 && (
        <span className={styles.badge}>
          <span aria-hidden="true">{number(order + 1)}</span>
          <span className="visuallyHidden">
            {t(order === 0 ? 'card.mark.first' : 'card.mark.second')}
          </span>
        </span>
      )}
      {isMiss && ' '}
      {isMiss && (
        <span className={styles.miss}>
          <X size="0.75rem" strokeWidth={3} aria-hidden="true" />
          {t('card.mark.miss')}
        </span>
      )}
    </div>
  );
}

interface SentenceProps {
  readonly fare: Fare;
  readonly last: Request | null;
  readonly part: 'fare' | 'ask';
}

function Sentence({ fare, last, part }: SentenceProps) {
  const { t } = useTranslation('inheritance', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const number = useNumberFormat();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const price = (kind: TicketKind) => number(priceCall(kind, fare).price);
  // The sentence names each ticket as its card does.
  const nameOf = (kind: TicketKind) =>
    isDeveloper ? TICKET_CLASSES[kind] : t(`tickets.kind.${kind}`);

  const sentence = () => {
    // Each part offers one kind of button, so its first sentence names only that one. The second names
    // no number, so that a new fare in the first part does not make a screen reader announce both.
    if (!last) return t(`tickets.start.${part}`, { fare: number(fare) });
    if (last.type === 'fare') {
      return t('tickets.fareSet', {
        fare: number(fare),
        ticket: price('ticket'),
        reduced: price('reduced'),
        student: price('student'),
        free: price('free'),
      });
    }
    const { searched, ran } = priceCall(last.kind, fare);
    const [found, base] = ran;
    // The method and the word that calls the class above, as the chosen language writes them.
    const names = {
      owner: nameOf(last.kind),
      price: price(last.kind),
      method: adapter.member('price'),
      keyword: adapter.syntax.superWord,
    };
    if (!found || !base) return t('tickets.own', names);
    const below = { ...names, base: nameOf(base) };
    return searched.length > 1
      ? t('tickets.inheritedHalf', { ...below, found: nameOf(found) })
      : t('tickets.half', below);
  };

  // The focus stays on the button that was pressed, so a screen reader announces the sentence.
  return (
    <p className={styles.sentence} role="status">
      {sentence()}
    </p>
  );
}
