import { PLAYERS, ROOM_NAMES, type Player, type Room } from '@objectverse/simulation-engine';
import { BedDouble, CookingPot, Link, Sofa, Users, type LucideIcon } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { atBeats } from '@/features/visualizer/beats.ts';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { changeOf } from './assemblyPicture.ts';
import styles from './AssemblyStage.module.scss';
import { useAssemblySession } from './session.ts';

/** A sign for each room, beside its name in words. */
const ROOM_ICONS: Readonly<Record<Room, LucideIcon>> = {
  kitchen: CookingPot,
  'living-room': Sofa,
  bedroom: BedDouble,
};

/**
 * The plot with the house and its rooms, and beside it the team and the bench with the players. A
 * change plays once in beats and ends by itself, so nothing needs a pause button. Each step draws
 * the stage anew, which starts its movement from the beginning. A whole that was just removed is
 * drawn once more for its exit, hidden from screen readers, because the caption says what happened.
 */
export function AssemblyStage() {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const step = useAssemblySession((session) => session.timeline.current);
  const change = changeOf(step);
  const { house, team } = step.state;
  const plot = useId();
  const club = useId();

  return (
    <div key={step.index} className={styles.stage} data-developer={isDeveloper || undefined}>
      <div className={styles.layout}>
        <div role="group" aria-labelledby={plot} className={styles.plot}>
          <Name id={plot} name="house" label={t('stage.plot')} points={house !== null} />
          <div className={styles.ground}>
            {house && (
              <House rooms={house.rooms} isNew={change.type === 'build'} kept={change.kept} />
            )}
            {change.demolished && (
              <div className={styles.leaving} aria-hidden="true">
                <House rooms={change.demolished} isNew={false} kept={null} />
                <span className={styles.unreachable}>{t('stage.unreachable')}</span>
              </div>
            )}
            {!house && <p className={styles.empty}>{t('stage.noHouse')}</p>}
          </div>
        </div>

        <div role="group" aria-labelledby={club} className={styles.club}>
          <Name id={club} name="team" label={t('stage.team')} points={team !== null} />
          <div className={styles.frame}>
            {team ? (
              <ul className={styles.badges} data-new={change.type === 'form' || undefined}>
                {team.players.map((player, index) => (
                  <li
                    key={player}
                    className={styles.badge}
                    data-joined={change.joined === player || undefined}
                    style={atBeats({ badge: 1 + index * 0.5 })}
                  >
                    <Link size="0.875rem" aria-hidden="true" />
                    <PlayerName player={player} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>{t('stage.noTeam')}</p>
            )}
            {change.dissolved && (
              <div className={styles.leaving} aria-hidden="true">
                <ul className={styles.badges}>
                  {change.dissolved.map((player) => (
                    <li key={player} className={styles.badge}>
                      <Link size="0.875rem" aria-hidden="true" />
                      <PlayerName player={player} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <Bench inTeam={team?.players ?? []} stayed={change.stayed} />
        </div>
      </div>
    </div>
  );
}

interface NameProps {
  readonly id: string;
  readonly name: 'house' | 'team';
  readonly label: string;
  /** Whether the name points to an object, or to nothing. */
  readonly points: boolean;
}

/** The heading of a part: words in _Real life_, and the name of the program in _Developer_. */
function Name({ id, name, label, points }: NameProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const type = name === 'house' ? 'House' : 'Team';
  return (
    <p id={id} className={styles.name}>
      {isDeveloper ? (
        <code dir="ltr">
          {points ? adapter.syntax.typedName(name, type) : `${name} = ${adapter.syntax.nothing}`}
        </code>
      ) : (
        label
      )}
      {isDeveloper && !points && <span className="visuallyHidden"> {t('stage.nothing')}</span>}
    </p>
  );
}

interface HouseProps {
  readonly rooms: readonly Room[];
  readonly isNew: boolean;
  /** The room that the house refused to give away in this step. */
  readonly kept: Room | null;
}

function House({ rooms, isNew, kept }: HouseProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  return (
    <div className={styles.house} data-new={isNew || undefined}>
      <ul className={styles.rooms} aria-label={t('objects.house')}>
        {rooms.map((room, index) => {
          const Icon = ROOM_ICONS[room];
          const isKept = kept === room;
          return (
            <li
              key={room}
              className={styles.room}
              data-kept={isKept || undefined}
              style={atBeats({ room: 1 + index * 0.5 })}
            >
              <Icon className={styles.roomIcon} size="1.125rem" aria-hidden="true" />
              <span className={styles.roomName}>
                {isDeveloper ? (
                  <code dir="ltr">
                    {adapter.syntax.construct('Room', adapter.literal(ROOM_NAMES[room]))}
                  </code>
                ) : (
                  t(`objects.${room}`)
                )}
              </span>{' '}
              <span className={styles.mark}>
                {isKept ? t('stage.kept') : t('stage.madeByHouse')}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

interface BenchProps {
  readonly inTeam: readonly Player[];
  /** Players who just left a team that went, or the team, and are still here. */
  readonly stayed: readonly Player[];
}

/** The players exist from the start and never go away. */
function Bench({ inTeam, stayed }: BenchProps) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const label = useId();
  return (
    <div className={styles.bench}>
      <p id={label} className={styles.benchName}>
        <Users size="1rem" aria-hidden="true" />
        {t('stage.bench')}
      </p>
      <ul aria-labelledby={label} className={styles.players}>
        {PLAYERS.map((player) => {
          const isMember = inTeam.includes(player);
          const hasStayed = stayed.includes(player);
          return (
            <li key={player} className={styles.player} data-member={isMember || undefined}>
              <span className={styles.avatar} aria-hidden="true">
                {t(`names.${player}`).charAt(0)}
              </span>
              <PlayerName player={player} />
              {(isMember || hasStayed) && ' '}
              {isMember && <span className={styles.mark}>{t('stage.inTeam')}</span>}
              {hasStayed && (
                <span className={styles.mark} data-stayed="">
                  {t('stage.stillHere', { who: player })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function PlayerName({ player }: { readonly player: Player }) {
  const { t } = useTranslation('object-relationships', { lng: useLocale() });
  const adapter = useLanguageAdapter();
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  return isDeveloper ? (
    <code dir="ltr" className={styles.playerName}>
      {adapter.syntax.typedName(player, 'Player')}
    </code>
  ) : (
    <span className={styles.playerName}>{t(`names.${player}`)}</span>
  );
}
