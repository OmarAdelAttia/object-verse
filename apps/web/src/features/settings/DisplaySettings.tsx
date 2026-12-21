import { THEME_PREFERENCES } from '@objectverse/design-tokens';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { Dialog } from '@/components/Dialog.tsx';
import { SegmentedControl } from '@/components/SegmentedControl.tsx';
import { MOTION_PREFERENCES, TEXT_SIZES, usePreferences } from '@/stores/preferences.ts';
import styles from './DisplaySettings.module.scss';

export function DisplaySettings() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { theme, motion, textSize, update, resetDisplay } = usePreferences();

  return (
    <>
      <Button size="small" onClick={() => setIsOpen(true)}>
        <SlidersHorizontal size="1rem" aria-hidden="true" />
        <span className={styles.label}>{t('shell.display')}</span>
      </Button>
      <Dialog
        title={t('display.title')}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        closeLabel={t('display.close')}
        actions={
          <Button variant="quiet" onClick={resetDisplay}>
            {t('display.reset')}
          </Button>
        }
      >
        <SegmentedControl
          showLegend
          legend={t('display.theme')}
          value={theme}
          onChange={(value) => update({ theme: value })}
          options={THEME_PREFERENCES.map((value) => ({
            value,
            label: t(`display.themes.${value}`),
          }))}
        />
        <div>
          <SegmentedControl
            showLegend
            legend={t('display.motion')}
            value={motion}
            onChange={(value) => update({ motion: value })}
            options={MOTION_PREFERENCES.map((value) => ({
              value,
              label: t(`display.motions.${value}`),
            }))}
          />
          <p className={styles.hint}>{t('display.motionHint')}</p>
        </div>
        <SegmentedControl
          showLegend
          legend={t('display.textSize')}
          value={textSize}
          onChange={(value) => update({ textSize: value })}
          options={TEXT_SIZES.map((value) => ({ value, label: t(`display.textSizes.${value}`) }))}
        />
      </Dialog>
    </>
  );
}
