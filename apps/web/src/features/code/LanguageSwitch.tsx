import { PROGRAMMING_LANGUAGES } from '@objectverse/language-adapters';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/Select.tsx';
import { usePreferences } from '@/stores/preferences.ts';

const OPTIONS = PROGRAMMING_LANGUAGES.map(({ id, displayName }) => ({
  value: id,
  label: displayName,
}));

/**
 * The programming language of the code and of the texts about it. A list, because the brief asks
 * for 28 languages, and a row of buttons holds a few at most (ADR 0022).
 */
export function LanguageSwitch() {
  const { t } = useTranslation();
  const chosen = usePreferences((state) => state.programmingLanguage);
  const update = usePreferences((state) => state.update);
  return (
    <Select
      label={t('lesson.programmingLanguage')}
      options={OPTIONS}
      value={chosen}
      onChange={(programmingLanguage) => update({ programmingLanguage })}
    />
  );
}
