import { coffeeCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { CoffeeControls } from './CoffeeControls.tsx';
import { CoffeeStage } from './CoffeeStage.tsx';
import { CoffeeState } from './CoffeeState.tsx';
import { examples } from './examples.ts';
import { useCoffeeSession } from './session.ts';
import { SwitchLab } from './SwitchLab.tsx';
import { useCoffeeNarration } from './useCoffeeNarration.ts';

/** Nothing in the coffee machines moves by itself, so the lesson offers no button that stops movement. */
export default function AbstractionLesson() {
  return (
    <Lesson
      session={useCoffeeSession}
      examples={examples}
      codeOf={coffeeCode}
      narrate={useCoffeeNarration()}
      Stage={CoffeeStage}
      Controls={CoffeeControls}
      ObjectState={CoffeeState}
      TransferPicture={SwitchLab}
    />
  );
}
