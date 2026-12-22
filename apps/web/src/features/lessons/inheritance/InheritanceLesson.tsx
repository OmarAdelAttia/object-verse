import { vehicleCode } from '@objectverse/simulation-engine';
import { Lesson } from '@/features/learning/Lesson.tsx';
import { examples } from './examples.ts';
import { useVehicleSession } from './session.ts';
import { TicketLab } from './TicketLab.tsx';
import { useVehicleNarration } from './useVehicleNarration.ts';
import { VehicleControls } from './VehicleControls.tsx';
import { VehicleStage } from './VehicleStage.tsx';
import { VehicleState } from './VehicleState.tsx';

/**
 * Each request plays once and ends by itself in under two seconds, and a fast vehicle shows its
 * speed with lines that stand still. So nothing needs a button that stops movement.
 */
export default function InheritanceLesson() {
  return (
    <Lesson
      session={useVehicleSession}
      examples={examples}
      codeOf={vehicleCode}
      narrate={useVehicleNarration()}
      Stage={VehicleStage}
      Controls={VehicleControls}
      ObjectState={VehicleState}
      TransferPicture={TicketLab}
    />
  );
}
