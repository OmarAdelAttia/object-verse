import { useTranslation } from 'react-i18next';
import styles from './UnchangedTag.module.scss';

/** Marks an object that the latest action did not touch. That is the point of the lesson. */
export function UnchangedTag() {
  const { t } = useTranslation();
  return <span className={styles.tag}>{t('cars.unchanged')}</span>;
}
