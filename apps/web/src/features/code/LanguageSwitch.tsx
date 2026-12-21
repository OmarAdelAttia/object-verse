import { PROGRAMMING_LANGUAGES } from '@objectverse/language-adapters';
import { useTranslation } from 'react-i18next';
import { SegmentedControl } from '@/components/SegmentedControl.tsx';
import { usePreferences } from '@/stores/preferences.ts';

const OPTIONS = PROGRAMMING_LANGUAGES.map(({ id, displayName }) => ({
  value: id,
  label: displayName,
}));

export function LanguageSwitch() {
  const { t } = useTranslation();
  const language = usePreferences((state) => state.programmingLanguage);
  const update = usePreferences((state) => state.update);
  return (
    <SegmentedControl
      legend={t('lesson.programmingLanguage')}
      options={OPTIONS}
      value={language}
      onChange={(programmingLanguage) => update({ programmingLanguage })}
    />
  );
}
