import { NAMES, type MemoryCommand, type MemoryName } from '@objectverse/simulation-engine';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './MemoryControls.module.scss';
import { requestCode } from './memoryPicture.ts';
import { useMemorySession } from './session.ts';

/**
 * The same five buttons for each label, whatever it points to, so that no button disappears under
 * the focus. A request that the program cannot carry out runs anyway and is refused, and the
 * caption says why. While the measurement runs, the button that started it finishes it, in the same
 * place.
 */
export function MemoryControls() {
  const { t } = useTranslation('names-and-objects', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const isMeasuring = useMemorySession(
    (session) => session.timeline.current.state.measuring !== null,
  );
  const run = (command: MemoryCommand) => useMemorySession.getState().run(command);
  const label = (command: MemoryCommand, words: string): ReactNode => {
    const code = isDeveloper ? requestCode(adapter, command) : null;
    return code ? <InlineCode code={code} /> : words;
  };

  return (
    <div className={styles.controls}>
      {NAMES.map((name) => {
        const other: MemoryName = name === 'today' ? 'backup' : 'today';
        const requests: readonly [MemoryCommand, string][] = [
          [{ type: 'create', name }, t('controls.create')],
          [
            { type: 'alias', name, sameAs: other },
            t('controls.alias', { other: t(`names.${other}`) }),
          ],
          [{ type: 'release', name }, t('controls.release')],
          [{ type: 'add', name }, t('controls.add')],
          isMeasuring
            ? [
                { type: 'return' },
                isDeveloper
                  ? t('controls.returnCode', { measure: adapter.member('measure') })
                  : t('controls.return'),
              ]
            : [{ type: 'call', name }, t('controls.call')],
        ];
        return (
          <Group
            key={name}
            name={
              isDeveloper ? <code dir="ltr">{adapter.identifier(name)}</code> : t(`names.${name}`)
            }
          >
            {requests.map(([command, words], index) => (
              <Button key={index} size="small" onClick={() => run(command)}>
                {label(command, words)}
              </Button>
            ))}
          </Group>
        );
      })}
    </div>
  );
}

function Group({ name, children }: { readonly name: ReactNode; readonly children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={styles.group}>
      <span id={id} className={styles.groupName}>
        {name}
      </span>
      {children}
    </div>
  );
}
