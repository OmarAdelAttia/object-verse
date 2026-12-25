import {
  narrateAssembly,
  type AssemblyNarration,
  type AssemblyStep,
  type Player,
  type Room,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { formatList, useLocale } from '@/i18n/useLocale.ts';

/** Phrases a recorded step of the laboratory in the language of the page, one sentence each. */
export function useAssemblyNarration(): (step: AssemblyStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('object-relationships', { lng: locale });

  return useCallback(
    (step) => {
      const players = (list: readonly Player[]) =>
        formatList(
          locale,
          list.map((player) => t(`names.${player}`)),
        );
      const rooms = (list: readonly Room[]) =>
        formatList(
          locale,
          list.map((room) => t(`names.${room}`)),
        );
      const phrase = (message: AssemblyNarration): string => {
        switch (message.id) {
          case 'opened':
            return t('narration.opened', { players: players(message.players) });
          case 'built':
            return t('narration.built', { rooms: rooms(message.rooms) });
          case 'demolished':
            return t('narration.demolished');
          case 'formed':
            return t('narration.formed', { players: players(message.players) });
          case 'dissolved':
            return t('narration.dissolved', {
              count: message.players.length,
              players: players(message.players),
              who: message.players[0] ?? '',
              // Arabic agrees with a group of women in the feminine. Only Sam is a man.
              gender: message.players.includes('sam') ? 'male' : 'female',
            });
          case 'kept':
            return t('narration.kept', { room: t(`names.${message.room}`) });
          case 'left':
          case 'joined':
            return t(`narration.${message.id}`, {
              player: t(`names.${message.player}`),
              who: message.player,
              count: message.players.length,
              players: players(message.players),
            });
          case 'built-already':
          case 'no-house':
          case 'formed-already':
          case 'no-team':
            return t(`narration.${message.id}`);
          case 'not-in-team':
          case 'in-team-already':
            return t(`narration.${message.id}`, {
              player: t(`names.${message.player}`),
              who: message.player,
            });
        }
      };
      return narrateAssembly(step).map(phrase);
    },
    [t, locale],
  );
}
