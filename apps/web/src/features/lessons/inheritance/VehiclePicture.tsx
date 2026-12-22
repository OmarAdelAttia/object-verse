import {
  VEHICLE_RULES,
  type VehicleChange,
  type VehicleObject,
  type VehicleSnapshot,
} from '@objectverse/simulation-engine';
import styles from './VehicleBay.module.scss';

/** A rectangle of a drawing, in the units of its view box. */
interface Part {
  readonly kind: 'wheel' | 'paint' | 'roof' | 'glass' | 'light' | 'seat' | 'bed';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

const part = (
  kind: Part['kind'],
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 2,
): Part => ({ kind, x, y, width, height, radius });

/**
 * The vehicles seen from above, with the front towards the end of the line. The wheels can be
 * counted: four for the car, two in a row for the motorcycle, six for the truck.
 */
const DRAWINGS: Readonly<Record<VehicleObject, readonly Part[]>> = {
  car: [
    part('wheel', 24, 5, 18, 8),
    part('wheel', 78, 5, 18, 8),
    part('wheel', 24, 51, 18, 8),
    part('wheel', 78, 51, 18, 8),
    part('paint', 8, 10, 104, 44, 14),
    part('roof', 38, 16, 38, 32, 6),
    part('glass', 78, 16, 14, 32, 4),
    part('glass', 22, 18, 10, 28, 3),
    part('light', 106, 14, 5, 8),
    part('light', 106, 42, 5, 8),
  ],
  motorcycle: [
    part('wheel', 4, 28, 26, 8, 4),
    part('wheel', 88, 28, 26, 8, 4),
    part('paint', 24, 23, 66, 18, 9),
    part('seat', 36, 25, 28, 14, 6),
    part('roof', 78, 10, 5, 44, 2.5),
    part('light', 112, 29, 5, 6),
  ],
  truck: [
    part('wheel', 16, 4, 16, 8),
    part('wheel', 36, 4, 16, 8),
    part('wheel', 90, 4, 16, 8),
    part('wheel', 16, 52, 16, 8),
    part('wheel', 36, 52, 16, 8),
    part('wheel', 90, 52, 16, 8),
    part('bed', 2, 8, 78, 48, 4),
    part('paint', 84, 10, 32, 44, 8),
    part('glass', 104, 16, 8, 32, 3),
    part('light', 113, 13, 4, 7),
    part('light', 113, 44, 4, 7),
  ],
};

/** The crate slots on the cargo bed of the truck. */
const SLOTS = Array.from({ length: VEHICLE_RULES.capacity }, (_, index) => 8 + index * 24);

/** Speed lines behind a vehicle, one for each step of 10 km/h, from the middle outwards. */
const LINES = [32, 22, 42, 12, 52, 27].map((y, index) => ({ y, length: index % 2 ? 16 : 24 }));

interface VehiclePictureProps {
  readonly object: VehicleObject;
  /** `null` until the object is built: the picture then shows its outline only. */
  readonly vehicle: VehicleSnapshot | null;
  /** Built by the latest request: the outline fills in, part by part. */
  readonly isNew: boolean;
  /** What the latest request changed in this object. */
  readonly change: VehicleChange | null;
}

/** A drawing for the eyes only. The bay around it says the same in words. */
export function VehiclePicture({ object, vehicle, isNew, change }: VehiclePictureProps) {
  const speed = vehicle?.speed ?? 0;
  const from = change?.field === 'speed' ? change.from : speed;
  const lineCount = (value: number) => Math.round(value / VEHICLE_RULES.step);
  const drawn = Math.max(lineCount(speed), lineCount(from));
  const way = from === speed ? undefined : speed > from ? 'faster' : 'slower';
  const cargo = vehicle?.cargo ?? 0;
  const newCrate = change?.field === 'cargo' && change.to > change.from ? change.to - 1 : null;
  const drawing = DRAWINGS[object];

  return (
    <svg
      viewBox="-34 0 154 64"
      className={styles.picture}
      data-object={object}
      data-new={isNew || undefined}
      data-way={way}
      aria-hidden="true"
      focusable="false"
    >
      <g className={styles.lines}>
        {LINES.slice(0, drawn).map(({ y, length }, index) => (
          <line
            key={y}
            x1={-6 - length}
            x2={-6}
            y1={y}
            y2={y}
            data-coming={(index >= lineCount(from) && index < lineCount(speed)) || undefined}
            data-leaving={index >= lineCount(speed) || undefined}
          />
        ))}
      </g>
      {(!vehicle || isNew) && (
        <g className={styles.outline}>
          {drawing
            .filter(({ kind }) => kind === 'wheel' || kind === 'paint' || kind === 'bed')
            .map((shape, index) => (
              <Shape key={index} shape={shape} />
            ))}
        </g>
      )}
      {vehicle && (
        <g className={styles.vehicle}>
          {drawing.map((shape, index) => (
            <Shape key={index} shape={shape} />
          ))}
          {object === 'truck' &&
            SLOTS.map((x, slot) =>
              slot < cargo ? (
                <g key={x} className={styles.crate} data-new={slot === newCrate || undefined}>
                  <rect x={x} y={14} width={20} height={36} rx={2} />
                  <line x1={x} x2={x + 20} y1={32} y2={32} />
                  <line x1={x + 10} x2={x + 10} y1={14} y2={50} />
                </g>
              ) : (
                <rect key={x} className={styles.slot} x={x} y={14} width={20} height={36} rx={2} />
              ),
            )}
        </g>
      )}
    </svg>
  );
}

function Shape({ shape: { kind, x, y, width, height, radius } }: { readonly shape: Part }) {
  return (
    <rect
      className={styles[kind]}
      data-late={kind === 'bed' || undefined}
      x={x}
      y={y}
      width={width}
      height={height}
      rx={radius}
    />
  );
}
