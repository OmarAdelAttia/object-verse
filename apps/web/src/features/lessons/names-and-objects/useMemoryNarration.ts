import {
  narrateMemory,
  type MemoryName,
  type MemoryNarration,
  type MemoryStep,
} from '@objectverse/simulation-engine';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { numberFormat } from '@/i18n/numbers.ts';
import { formatList, useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';

/**
 * Phrases a recorded step of the laboratory in the language of the page, one sentence each. _Real
 * life_ tells it with labels and jars, _Developer_ with the names and objects of the code, as the
 * cards of the same view do.
 */
export function useMemoryNarration(): (step: MemoryStep) => readonly string[] {
  const locale = useLocale();
  const { t } = useTranslation('names-and-objects', { lng: locale });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();

  return useCallback(
    (step) => {
      const view = isDeveloper ? 'developer' : 'realLife';
      const number = numberFormat(locale);
      const name = (each: MemoryName) =>
        isDeveloper ? adapter.identifier(each) : t(`names.${each}`);
      const names = (list: readonly MemoryName[]) => formatList(locale, list.map(name));
      // The name of the function as the language spells it, `Measure` in C#.
      const common = {
        nothing: adapter.syntax.nothing,
        language: adapter.id,
        measure: adapter.member('measure'),
      };

      const phrase = (message: MemoryNarration): string => {
        switch (message.id) {
          case 'opened':
          case 'measuring':
          case 'not-measuring':
            return t(`narration.${view}.${message.id}`, common);
          case 'created':
            return t(`narration.${view}.created`, {
              name: name(message.name),
              jar: number(message.sample),
            });
          case 'moved':
            return t(`narration.${view}.moved`, {
              name: name(message.name),
              jar: number(message.sample),
              from: number(message.from),
            });
          case 'aliased':
            return t(`narration.${view}.aliased`, {
              name: name(message.name),
              sameAs: name(message.sameAs),
              jar: number(message.sample),
            });
          case 'same-already':
            return t(`narration.${view}.same-already`, {
              ...common,
              name: name(message.name),
              hasJar: message.sample === null ? 'no' : 'yes',
              jar: message.sample === null ? '' : number(message.sample),
            });
          case 'emptied':
          case 'empty-already':
          case 'no-object':
            return t(`narration.${view}.${message.id}`, { ...common, name: name(message.name) });
          case 'added': {
            const added = t(`narration.${view}.added`, {
              name: name(message.name),
              jar: number(message.sample),
              reading: number(message.reading),
            });
            if (message.others.length === 0) return added;
            const seen = t(`narration.${view}.seen`, {
              count: message.others.length,
              others: names(message.others),
            });
            return `${added} ${seen}`;
          }
          case 'called':
            return t(`narration.${view}.called`, {
              ...common,
              name: name(message.name),
              jar: number(message.sample),
              reading: number(message.reading),
            });
          case 'returned':
          case 'kept':
            return t(`narration.${view}.${message.id}`, {
              ...common,
              count: message.names.length,
              names: names(message.names),
              jar: number(message.sample),
            });
          case 'unreachable':
            return t(`narration.${view}.unreachable`, {
              ...common,
              count: message.samples.length,
              jars: formatList(locale, message.samples.map(number)),
            });
        }
      };
      return narrateMemory(step).map(phrase);
    },
    [t, locale, isDeveloper, adapter],
  );
}
