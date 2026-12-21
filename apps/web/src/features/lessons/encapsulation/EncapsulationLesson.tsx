import { bankCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { BankControls } from './BankControls.tsx';
import { BankStage } from './BankStage.tsx';
import { BankState } from './BankState.tsx';
import { MeterLab } from './MeterLab.tsx';
import { examples } from './examples.ts';
import { useBankSession } from './session.ts';
import { useBankNarration } from './useBankNarration.ts';

/** Nothing in the bank moves by itself, so the lesson offers no button that stops movement. */
export default function EncapsulationLesson() {
  return (
    <Lesson
      session={useBankSession}
      examples={examples}
      codeOf={bankCode}
      narrate={useBankNarration()}
      Stage={BankStage}
      Controls={BankControls}
      ObjectState={BankState}
      TransferPicture={MeterLab}
    />
  );
}
