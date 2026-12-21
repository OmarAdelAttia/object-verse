import {
  CAR_PATHS,
  HIDDEN_PATHS,
  SPOKE_ANGLES,
  SPOKE_PATH,
  SPOKE_PATH_MIRRORED,
  WHEEL,
} from './carGeometry.ts';
import styles from './CarLines.module.scss';

const DETAILS = [
  CAR_PATHS.glass,
  CAR_PATHS.pillar,
  CAR_PATHS.door,
  CAR_PATHS.handle,
  CAR_PATHS.headlight,
  CAR_PATHS.taillight,
  CAR_PATHS.intake,
  CAR_PATHS.mirror,
  CAR_PATHS.fuelFlap,
  CAR_PATHS.fin,
  CAR_PATHS.exhaust,
  CAR_PATHS.crease,
];

const HIDDEN = [
  CAR_PATHS.seat,
  CAR_PATHS.rearSeat,
  CAR_PATHS.steeringWheel,
  ...Object.values(HIDDEN_PATHS),
];

/**
 * The car as line work: what the class describes before any object exists. Parts draw themselves
 * in the order body, wheels, details when an ancestor carries `data-draw="true"`.
 */
export function CarLines({ simple = false }: { readonly simple?: boolean }) {
  return (
    <g className={styles.lines} data-simple={simple || undefined}>
      <path className={styles.body} d={CAR_PATHS.body} pathLength="1" />
      {[WHEEL.rearX, WHEEL.frontX].map((x) => (
        <g key={x} transform={`translate(${x} ${WHEEL.y})`}>
          <circle className={styles.wheel} r={WHEEL.radius} pathLength="1" />
          <circle className={styles.wheel} r={WHEEL.rimRadius} pathLength="1" />
          <g className={styles.details}>
            {!simple && <circle r={WHEEL.radius - 6} />}
            {SPOKE_ANGLES.map((angle) => (
              <g key={angle} transform={`rotate(${angle})`}>
                <path d={SPOKE_PATH} />
                <path d={SPOKE_PATH_MIRRORED} />
              </g>
            ))}
            <circle r="5.6" />
          </g>
        </g>
      ))}
      <g className={styles.details}>
        {(simple ? DETAILS.slice(0, 3) : DETAILS).map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
      {!simple && (
        <g className={styles.hidden}>
          {HIDDEN.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>
      )}
    </g>
  );
}
