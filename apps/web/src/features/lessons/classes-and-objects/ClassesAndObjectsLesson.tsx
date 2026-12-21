import { carCode, type FactoryState } from '@objectverse/simulation-engine';
import { CarStateTable } from '@/features/cars/CarStateTable.tsx';
import { useCarNarration } from '@/features/cars/useCarNarration.ts';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { usePreferences } from '@/stores/preferences.ts';
import { CarControls } from './CarControls.tsx';
import { CarStage } from './CarStage.tsx';
import { PhoneLab } from './PhoneLab.tsx';
import { examples } from './examples.ts';
import { useCarSession } from './session.ts';

export default function ClassesAndObjectsLesson() {
  return (
    <Lesson
      session={useCarSession}
      examples={examples}
      codeOf={carCode}
      narrate={useCarNarration()}
      isLively={isAnyEngineOn}
      Stage={CarStage}
      Controls={CarControls}
      ObjectState={CarState}
      TransferPicture={PhoneLab}
    />
  );
}

const isAnyEngineOn = ({ cars }: FactoryState): boolean => cars.some(({ engineOn }) => engineOn);

function CarState() {
  const isDeveloper = usePreferences((state) => state.mode === 'developer');
  const step = useCarSession((session) => session.timeline.current);
  return <CarStateTable step={step} asCode={isDeveloper} />;
}
