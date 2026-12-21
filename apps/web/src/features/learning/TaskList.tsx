import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import styles from './TaskList.module.scss';
import { useSession } from './lessonContext.ts';

interface TaskListProps {
  readonly tasks: readonly { readonly id: string; readonly label: string }[];
}

/** Goals that tick themselves off as the learner uses the simulation. */
export function TaskList({ tasks }: TaskListProps) {
  const { t } = useTranslation();
  const achieved = useSession(({ progress }) => progress.tasks);
  return (
    <section className={styles.tasks}>
      <h2>{t('lesson.tasks')}</h2>
      <ul>
        {tasks.map(({ id, label }) => {
          const isDone = achieved.includes(id);
          return (
            <li key={id} data-done={isDone}>
              <i aria-hidden="true">{isDone && <Check size="0.875rem" strokeWidth={3} />}</i>
              {label}
              <span className="visuallyHidden">
                {' '}
                ({isDone ? t('lesson.taskDone') : t('lesson.taskOpen')})
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
