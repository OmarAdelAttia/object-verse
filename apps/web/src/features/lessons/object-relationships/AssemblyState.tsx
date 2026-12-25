import { PLAYER_NAMES, PLAYERS, ROOM_NAMES } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import {
  StateTable,
  type InspectedObject,
  type InspectedValue,
} from '@/features/visualizer/StateTable.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { formatList, useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { useAssemblySession } from './session.ts';

/**
 * The house, the team and the players at the current step, with only the fields that each object
 * has: the rooms of the house, the players of the team and the name of each player. A player does
 * not know its team, so the table shows no such field. Developers read the fields and values as the
 * code writes them, and the team lists the names through which the program reaches its players.
 */
export function AssemblyState() {
  const locale = useLocale();
  const { t } = useTranslation('object-relationships', { lng: locale });
  const { t: tUi } = useTranslation();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const { state, outcome } = useAssemblySession((session) => session.timeline.current);
  const changed = outcome?.status === 'accepted' ? outcome.type : null;
  const absent: InspectedValue = {
    text: isDeveloper ? t('state.noField') : t('state.notApplicable'),
    isChanged: false,
    isAbsent: true,
  };
  const list = (items: readonly string[]) =>
    isDeveloper
      ? `[${items.join(', ')}]`
      : items.length
        ? formatList(locale, items)
        : t('state.none');
  const room = (name: string) => adapter.syntax.construct('Room', adapter.literal(name));

  const objects: InspectedObject[] = [];
  // The number of an object is its place in the table, counted when it is added.
  const identity = () => tUi('workbench.identityValue', { serial: objects.length + 1 });
  if (state.house) {
    objects.push({
      id: 'house',
      name: isDeveloper ? 'house' : t('objects.house'),
      identity: identity(),
      values: [
        {
          text: list(
            state.house.rooms.map((name) =>
              isDeveloper ? room(ROOM_NAMES[name]) : t(`rooms.${name}`),
            ),
          ),
          isChanged: changed === 'build',
        },
        absent,
        absent,
      ],
    });
  }
  if (state.team) {
    objects.push({
      id: 'team',
      name: isDeveloper ? 'team' : t('objects.team'),
      identity: identity(),
      values: [
        absent,
        {
          text: list(
            state.team.players.map((player) =>
              isDeveloper ? adapter.identifier(player) : t(`names.${player}`),
            ),
          ),
          isChanged: changed === 'form' || changed === 'leave' || changed === 'join',
        },
        absent,
      ],
    });
  }
  for (const player of PLAYERS) {
    const name = t(`names.${player}`);
    objects.push({
      id: player,
      name: isDeveloper ? adapter.identifier(player) : name,
      identity: identity(),
      values: [
        absent,
        absent,
        { text: isDeveloper ? adapter.literal(PLAYER_NAMES[player]) : name, isChanged: false },
      ],
    });
  }

  return (
    <StateTable
      caption={t('state.caption')}
      emptyNote={t('state.empty')}
      asCode={isDeveloper}
      fields={
        isDeveloper
          ? [
              ...['rooms', 'players'].map((field) =>
                adapter.syntax.privateMember(adapter.identifier(field)),
              ),
              'name',
            ]
          : [t('state.rooms'), t('state.players'), t('state.name')]
      }
      objects={objects}
    />
  );
}
