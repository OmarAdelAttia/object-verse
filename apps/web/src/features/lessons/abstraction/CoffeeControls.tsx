import {
  COFFEE_OBJECTS,
  COFFEE_OPERATIONS,
  type CoffeeObject,
} from '@objectverse/simulation-engine';
import { Eye } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { useLanguageAdapter } from '@/hooks/useLanguageAdapter.ts';
import { useLocale } from '@/i18n/useLocale.ts';
import { usePreferences } from '@/stores/preferences.ts';
import styles from './CoffeeControls.module.scss';
import { requestCode } from './coffeePicture.ts';
import { useHousing } from './housing.ts';
import { useCoffeeSession } from './session.ts';

/**
 * The same buttons for both machines. Every button stays enabled, also with an empty tank, because
 * the refusal belongs to the contract. Making the housings transparent only changes the view.
 */
export function CoffeeControls() {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const isTransparent = useHousing((housing) => housing.isTransparent);

  return (
    <div className={styles.controls}>
      <Button
        size="small"
        className={styles.toggle}
        aria-pressed={isTransparent}
        onClick={useHousing.getState().toggle}
      >
        <Eye size="1rem" aria-hidden="true" />
        {t('controls.seeInside')}
      </Button>
      <div className={styles.objects}>
        {COFFEE_OBJECTS.map((target) => (
          <Requests key={target} target={target} />
        ))}
      </div>
    </div>
  );
}

function Requests({ target }: { readonly target: CoffeeObject }) {
  const { t } = useTranslation('abstraction', { lng: useLocale() });
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const adapter = useLanguageAdapter();
  const name = useId();

  return (
    <div role="group" aria-labelledby={name} className={styles.object}>
      <span id={name} className={styles.objectName}>
        {t(`objects.${target}`)}
      </span>
      {COFFEE_OPERATIONS.map((type) => (
        <Button
          key={type}
          size="small"
          onClick={() => useCoffeeSession.getState().run({ type, target })}
        >
          {/* A program of three lines has no short code, so "By hand" keeps its words. */}
          {isDeveloper && type !== 'by-hand' ? (
            <InlineCode code={requestCode(adapter, { type, target })} />
          ) : (
            t(`controls.${type}`)
          )}
        </Button>
      ))}
    </div>
  );
}
