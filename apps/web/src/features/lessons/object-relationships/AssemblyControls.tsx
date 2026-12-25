import { PLAYERS, type AssemblyCommand } from '@objectverse/simulation-engine';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './AssemblyControls.module.scss';
import { requestCode } from './assemblyPicture.ts';
import { useAssemblySession } from './session.ts';

const TAKE_KITCHEN: AssemblyCommand = { type: 'take', room: 'kitchen' };

/**
 * One button for each whole, which builds it or removes it, so that the focus stays on the same
 * button when the whole comes or goes. The kitchen can be asked for while the house stands, and
 * each player can leave or join while there is a team.
 */
export function AssemblyControls() {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const state = useAssemblySession((session) => session.timeline.current.state);
  const run = (command: AssemblyCommand) => useAssemblySession.getState().run(command);
  const label = (command: AssemblyCommand, words: string): ReactNode =>
    isDeveloper ? <InlineCode code={requestCode(adapter, command)} /> : words;

  const house: AssemblyCommand = { type: state.house ? 'demolish' : 'build' };
  const team: AssemblyCommand = { type: state.team ? 'dissolve' : 'form' };

  return (
    <div className={styles.controls}>
      <Group name={t('controls.house')}>
        <Button size="small" onClick={() => run(house)}>
          {label(house, t(`controls.${house.type}`))}
        </Button>
        {state.house && (
          <Button size="small" onClick={() => run(TAKE_KITCHEN)}>
            {label(TAKE_KITCHEN, t('controls.take'))}
          </Button>
        )}
      </Group>
      <Group name={t('controls.team')}>
        <Button size="small" onClick={() => run(team)}>
          {label(team, t(`controls.${team.type}`))}
        </Button>
      </Group>
      {state.team && (
        <Group name={t('controls.players')}>
          {PLAYERS.map((player) => {
            const command: AssemblyCommand = {
              type: state.team?.players.includes(player) ? 'leave' : 'join',
              player,
            };
            return (
              <Button key={player} size="small" onClick={() => run(command)}>
                {label(
                  command,
                  t(`controls.${command.type}`, { player: t(`names.${player}`), who: player }),
                )}
              </Button>
            );
          })}
        </Group>
      )}
    </div>
  );
}

function Group({ name, children }: { readonly name: string; readonly children: ReactNode }) {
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
