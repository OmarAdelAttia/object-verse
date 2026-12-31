import { PROGRAMMING_LANGUAGES } from '@objectverse/language-adapters';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/Select.tsx';
import { useLeftToRight } from '@/i18n/bidi.ts';
import { usePreferences } from '@/stores/preferences.ts';

/**
 * The programming language of the code and of the texts about it. A list, because the brief asks
 * for 28 languages, and a row of buttons holds a few at most (ADR 0022).
 */
export function LanguageSwitch() {
  const { t } = useTranslation();
  const chosen = usePreferences((state) => state.programmingLanguage);
  const update = usePreferences((state) => state.update);
  // A name such as `C#` or `C++` keeps its signs after its letter in a page from right to left.
  const leftToRight = useLeftToRight();
  const options = PROGRAMMING_LANGUAGES.map(({ id, displayName }) => ({
    value: id,
    label: leftToRight(displayName),
  }));
  return (
    <Select
      label={t('lesson.programmingLanguage')}
      options={options}
      value={chosen}
      onChange={(programmingLanguage) => update({ programmingLanguage })}
    />
  );
}
