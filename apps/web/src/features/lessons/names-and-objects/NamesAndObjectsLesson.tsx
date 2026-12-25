import { memoryCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { DocumentLab } from './DocumentLab.tsx';
import { examples } from './examples.ts';
import { MemoryControls } from './MemoryControls.tsx';
import { MemoryStage } from './MemoryStage.tsx';
import { MemoryState } from './MemoryState.tsx';
import { useMemorySession } from './session.ts';
import { useMemoryNarration } from './useMemoryNarration.ts';

/**
 * Each change plays once and ends by itself in about a second, and nothing moves between changes.
 * So nothing needs a button that stops movement.
 */
export default function NamesAndObjectsLesson() {
  return (
    <Lesson
      session={useMemorySession}
      examples={examples}
      codeOf={memoryCode}
      narrate={useMemoryNarration()}
      Stage={MemoryStage}
      Controls={MemoryControls}
      ObjectState={MemoryState}
      TransferPicture={DocumentLab}
    />
  );
}
