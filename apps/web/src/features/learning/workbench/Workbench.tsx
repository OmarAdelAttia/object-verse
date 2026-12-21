import type { Lesson } from '@objectverse/educational-content';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button.tsx';
import { IconButton } from '@/components/IconButton.tsx';
import { Tabs } from '@/components/Tabs.tsx';
import { PauseMovement } from '@/features/visualizer/PauseMovement.tsx';
import { useLesson, useRecording } from '../lessonContext.ts';
import { CaptionBar } from './CaptionBar.tsx';
import { CodePanel } from './CodePanel.tsx';
import { TimelineBar } from './TimelineBar.tsx';
import { TranscriptPanel } from './TranscriptPanel.tsx';
import styles from './Workbench.module.scss';

type Panel = 'state' | 'code' | 'transcript';

/** There is one workbench per page, so other parts of the page can lead to it. */
export const WORKBENCH_ID = 'workbench';

interface WorkbenchProps {
  readonly texts: Lesson['workbench'];
  readonly initialPanel?: Panel;
}

/**
 * Everything here shows the same recorded step: the picture, the caption, the state, the code and
 * the transcript. They cannot drift apart, because none of them keeps a state of its own.
 */
export function Workbench({ texts, initialPanel = 'state' }: WorkbenchProps) {
  const { t } = useTranslation();
  const container = useRef<HTMLElement>(null);
  const [panel, setPanel] = useState<Panel>(initialPanel);
  const [isPaused, setIsPaused] = useState(false);
  const fullScreen = useFullScreen(container);
  const { session, Stage, Controls, ObjectState } = useLesson();
  const { clear } = session.getState();
  const { isLively } = useRecording();

  return (
    <section
      ref={container}
      id={WORKBENCH_ID}
      tabIndex={-1}
      aria-label={texts.title}
      className={styles.workbench}
    >
      <Stage isPaused={isPaused} />
      <CaptionBar />
      <Controls />
      <TimelineBar />
      <Tabs
        label={t('workbench.panels')}
        active={panel}
        onChange={setPanel}
        tools={
          <>
            <PauseMovement isLively={isLively} isPaused={isPaused} onChange={setIsPaused} />
            <Button size="small" variant="quiet" onClick={clear}>
              {texts.clear}
            </Button>
            {fullScreen.isSupported && (
              <IconButton
                icon={fullScreen.isActive ? Minimize2 : Maximize2}
                label={
                  fullScreen.isActive ? t('workbench.exitFullScreen') : t('workbench.fullScreen')
                }
                onClick={fullScreen.toggle}
              />
            )}
          </>
        }
        tabs={[
          {
            id: 'state',
            label: t('workbench.state'),
            content: <ObjectState />,
          },
          {
            id: 'code',
            label: t('workbench.code'),
            content: <CodePanel emptyProgram={texts.emptyProgram} />,
          },
          {
            id: 'transcript',
            label: t('workbench.transcript'),
            content: <TranscriptPanel />,
          },
        ]}
      />
    </section>
  );
}

function useFullScreen(target: RefObject<HTMLElement | null>) {
  const isActive = useSyncExternalStore(
    (onChange) => {
      document.addEventListener('fullscreenchange', onChange);
      return () => document.removeEventListener('fullscreenchange', onChange);
    },
    () => Boolean(document.fullscreenElement),
  );
  return {
    isActive,
    // iPhones cannot show an element full screen, so the button is not offered there.
    isSupported: document.fullscreenEnabled,
    toggle: () => {
      const request = isActive ? document.exitFullscreen() : target.current?.requestFullscreen();
      request?.catch(() => undefined);
    },
  };
}
