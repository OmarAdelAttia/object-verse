import {
  ReferenceLabEngine,
  Timeline,
  namesFor,
  phoneStatement,
  type PhoneSnapshot,
  type ReferenceLabCommand,
  type ReferenceLabState,
} from '@objectverse/simulation-engine';
import { ArrowDown } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import type { TransferPictureProps } from '@/features/learning/lessonContext.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import styles from './PhoneLab.module.scss';
import { PhonePicture } from './PhonePicture.tsx';

const engine = new ReferenceLabEngine();

interface Story {
  readonly setup: readonly ReferenceLabCommand[];
  /** Happens when the learner has answered. */
  readonly event: ReferenceLabCommand;
}

/** First two objects, then two names for one object. */
const STORIES: Readonly<Record<string, Story>> = {
  independent: { setup: [], event: { type: 'call', name: 'phone-a' } },
  shared: {
    setup: [{ type: 'bind', name: 'work-phone', sameAs: 'phone-a' }],
    event: { type: 'call', name: 'work-phone' },
  },
};

export function PhoneLab({ part, answer }: TransferPictureProps) {
  const { t } = useTranslation('classes-and-objects', { lng: useLocale() });
  const [calls, setCalls] = useState(0);
  const adapter = useLanguageAdapter();
  const story = STORIES[part];
  if (!story) return null;

  const commands = answer === null ? story.setup : [...story.setup, story.event];
  const { state, command } = Timeline.replay(engine, commands).current;
  const statement = command && phoneStatement(command);

  return (
    <div className={styles.lab}>
      <div className={styles.phones}>
        {state.phones.map((phone) => (
          <PhoneWithNames key={phone.id} phone={phone} state={state} ringId={calls} />
        ))}
      </div>
      <div className={styles.caption}>
        {statement && <Statement adapter={adapter}>{adapter.write(statement)}</Statement>}
        {answer !== null && (
          <Button size="small" onClick={() => setCalls(calls + 1)}>
            {t('phones.callAgain')}
          </Button>
        )}
      </div>
    </div>
  );
}

interface PhoneWithNamesProps {
  readonly phone: PhoneSnapshot;
  readonly state: ReferenceLabState;
  /** A new value restarts the ringing animation. */
  readonly ringId: number;
}

/** Names stand above the object they refer to. Two names above one phone are still one phone. */
function PhoneWithNames({ phone, state, ringId }: PhoneWithNamesProps) {
  const { t } = useTranslation('classes-and-objects', { lng: useLocale() });
  return (
    <div className={styles.phone}>
      <ul className={styles.names}>
        {namesFor(state, phone.id).map((name) => (
          <li key={name}>{t(`phones.names.${name}`)}</li>
        ))}
      </ul>
      <ArrowDown size="1.375rem" aria-hidden="true" />
      <PhonePicture key={ringId} isRinging={phone.ringing} />
      <strong data-ringing={phone.ringing}>
        {phone.ringing ? t('phones.ringing') : t('phones.quiet')}
      </strong>
    </div>
  );
}
