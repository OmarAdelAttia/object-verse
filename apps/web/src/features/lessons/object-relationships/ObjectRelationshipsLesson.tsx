import { assemblyCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { AssemblyControls } from './AssemblyControls.tsx';
import { AssemblyStage } from './AssemblyStage.tsx';
import { AssemblyState } from './AssemblyState.tsx';
import { examples } from './examples.ts';
import { LibraryLab } from './LibraryLab.tsx';
import { useAssemblySession } from './session.ts';
import { useAssemblyNarration } from './useAssemblyNarration.ts';

/**
 * Each change plays once and ends by itself in about a second, and nothing moves between changes.
 * So nothing needs a button that stops movement.
 */
export default function ObjectRelationshipsLesson() {
  return (
    <Lesson
      session={useAssemblySession}
      examples={examples}
      codeOf={assemblyCode}
      narrate={useAssemblyNarration()}
      Stage={AssemblyStage}
      Controls={AssemblyControls}
      ObjectState={AssemblyState}
      TransferPicture={LibraryLab}
    />
  );
}
