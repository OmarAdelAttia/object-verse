import type { PaintColor } from '@objectverse/simulation-engine';
import { memo, useId, type RefObject } from 'react';
import { cx } from '@/components/cx.ts';
import {
  CAR_PATHS,
  CAR_VIEWBOX,
  GROUND_Y,
  SPOKE_ANGLES,
  SPOKE_PATH,
  SPOKE_PATH_MIRRORED,
  WHEEL,
} from './carGeometry.ts';
import { PAINT_HEX } from './paint.ts';
import styles from './PaintedCar.module.scss';
import type { MovingCarParts } from './useDrive.ts';

interface PaintedCarProps extends MovingCarParts {
  readonly color: PaintColor;
  readonly engineOn: boolean;
  /** Plays the assembly: outline, body, then wheels. */
  readonly isAssembling: boolean;
  /** Exhaust and idling. Off when movement is reduced, paused or not wanted. */
  readonly isLively: boolean;
}

const INK = '#0B1020';
const RUBBER = '#10151F';

/** A car that exists: the blueprint's geometry, filled with paint, glass, metal and light. */
export function PaintedCar({
  color,
  engineOn,
  isAssembling,
  isLively,
  bodyRef,
  rearWheelRef,
  frontWheelRef,
}: PaintedCarProps) {
  const id = useId();
  const url = (name: string): string => `url(#${id}-${name})`;

  return (
    <svg
      viewBox={`0 0 ${CAR_VIEWBOX.width} 188`}
      className={cx(styles.car, isAssembling && styles.assembling)}
      aria-hidden="true"
    >
      <defs>
        <Gradient id={`${id}-sheen`} y1={40} y2={112} stops={SHEEN} />
        <Gradient id={`${id}-shade`} y1={112} y2={156} stops={SHADE} />
        <Gradient id={`${id}-glass`} x1={150} x2={210} y1={46} y2={96} stops={GLASS} />
        <Gradient id={`${id}-rim`} y1={-22} y2={0} stops={RIM} />
        <Gradient id={`${id}-beam`} x1={440} x2={480} y1={0} y2={0} stops={BEAM} />
        <radialGradient id={`${id}-shadow`}>
          <stop offset="0" stopColor={INK} stopOpacity="0.5" />
          <stop offset="0.7" stopColor={INK} stopOpacity="0.22" />
          <stop offset="1" stopColor={INK} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-body`}>
          <path d={CAR_PATHS.body} />
        </clipPath>
        <clipPath id={`${id}-window`}>
          <path d={CAR_PATHS.glass} />
        </clipPath>
      </defs>

      <ellipse
        className={styles.shadow}
        cx="243"
        cy={GROUND_Y}
        rx="222"
        ry="10"
        fill={url('shadow')}
      />
      {engineOn && isLively && <Exhaust />}

      <g ref={bodyRef} className={styles.body}>
        <g className={cx(styles.chassis, engineOn && isLively && styles.idling)}>
          <path d={CAR_PATHS.exhaust} fill="#7C899D" />
          <path d={CAR_PATHS.underbody} fill={RUBBER} />
          <path d={CAR_PATHS.wheelArches} fill="#0C111B" />

          <g className={styles.paint} style={{ fill: PAINT_HEX[color] }}>
            <path d={CAR_PATHS.fin} />
            <path d={CAR_PATHS.body} />
          </g>
          <path d={CAR_PATHS.body} fill={url('sheen')} />
          <path d={CAR_PATHS.creaseShade} fill={INK} opacity="0.1" clipPath={url('body')} />
          <path d={CAR_PATHS.body} fill={url('shade')} />
          <path
            d={CAR_PATHS.crease}
            fill="none"
            stroke="#fff"
            strokeOpacity="0.5"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          <path d={CAR_PATHS.glass} fill={url('glass')} />
          <g clipPath={url('window')}>
            <path d={CAR_PATHS.rearSeat} fill="#0C111B" opacity="0.75" />
            <path d={CAR_PATHS.seat} fill="#0C111B" opacity="0.8" />
            <path
              d={CAR_PATHS.steeringWheel}
              stroke="#0C111B"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path d={CAR_PATHS.reflections} fill="#fff" opacity="0.12" />
            <path d={CAR_PATHS.pillar} fill="#0F1522" />
          </g>

          <g fill="none" stroke={INK}>
            <path d={CAR_PATHS.glass} strokeOpacity="0.6" strokeWidth="1.8" />
            <path d={CAR_PATHS.door} strokeOpacity="0.42" strokeWidth="1.2" />
            <path d={CAR_PATHS.fuelFlap} strokeOpacity="0.32" />
          </g>
          <path d={CAR_PATHS.handle} fill={INK} opacity="0.35" />
          <path
            d="M223 106.200H245"
            stroke="#fff"
            strokeOpacity="0.7"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path d={CAR_PATHS.sill} fill="#141A26" />
          <path d={CAR_PATHS.intake} fill="#141A26" />
          <path d={CAR_PATHS.mirror} className={styles.paint} style={{ fill: PAINT_HEX[color] }} />
          <path d={CAR_PATHS.mirror} fill={INK} opacity="0.16" />

          <path d={CAR_PATHS.taillight} className={styles.light} fill="#8E1F1B" />
          <path
            d={CAR_PATHS.headlight}
            className={styles.light}
            fill="#C9D4E4"
            stroke={INK}
            strokeOpacity="0.3"
          />
          <g className={styles.lit} data-on={engineOn}>
            <path d={CAR_PATHS.taillight} fill="#FF4B3E" />
            <path d={CAR_PATHS.headlight} fill="#FFF6D6" />
            <path d="M444 116L480 98V150L447 125Z" fill={url('beam')} />
          </g>
        </g>
      </g>

      <Wheel x={WHEEL.rearX} ref={rearWheelRef} rim={url('rim')} />
      <Wheel x={WHEEL.frontX} ref={frontWheelRef} rim={url('rim')} />

      {isAssembling && (
        <path d={CAR_PATHS.body} pathLength="1" className={styles.outline} fill="none" />
      )}
    </svg>
  );
}

interface WheelProps {
  readonly x: number;
  /** Points to the part that turns while the car drives. */
  readonly ref: RefObject<SVGGElement | null>;
  readonly rim: string;
}

const Wheel = memo(function Wheel({ x, ref, rim }: WheelProps) {
  return (
    <g transform={`translate(${x} ${WHEEL.y})`}>
      <g className={styles.wheel}>
        <circle r={WHEEL.radius} fill="#161C28" />
        <circle r={WHEEL.radius - 1.2} fill="none" stroke="#39455C" />
        <circle r={WHEEL.radius - 6} fill="none" stroke="#0B0F18" strokeWidth="1.5" />
        <circle r="24.5" fill="#0E131D" />
        <circle r="16" fill="#5C6980" stroke="#3B465A" strokeWidth="3" />
        {/* The brake caliper is bolted to the car, so it does not turn with the wheel. */}
        <path
          d="M-13.500 -9A16.200 16.200 0 0 1 -9 -13.500L-5.500 -8.300A10 10 0 0 0 -8.300 -5.500Z"
          fill="#E0483E"
          transform="rotate(-38)"
        />
        <g ref={ref}>
          {SPOKE_ANGLES.map((spoke) => (
            <g key={spoke} transform={`rotate(${spoke})`} fill={rim}>
              <path d={SPOKE_PATH} />
              <path d={SPOKE_PATH_MIRRORED} />
            </g>
          ))}
          <circle r={WHEEL.rimRadius} fill="none" stroke="#DDE4EE" strokeWidth="2.6" />
          <circle r="5.6" fill="#C6D0DE" />
          <circle r="2.4" fill="#4F46E5" />
        </g>
      </g>
    </g>
  );
});

function Exhaust() {
  return (
    <g className={styles.exhaust}>
      <circle cx="30" cy="157" r="4" />
      <circle cx="30" cy="157" r="4" />
      <circle cx="30" cy="157" r="4" />
    </g>
  );
}

type Stop = readonly [offset: number, color: string, opacity: number];

const SHEEN: readonly Stop[] = [
  [0, '#fff', 0.36],
  [0.6, '#fff', 0.1],
  [1, '#fff', 0],
];
const SHADE: readonly Stop[] = [
  [0, INK, 0],
  [1, INK, 0.42],
];
const GLASS: readonly Stop[] = [
  [0, '#5E7391', 1],
  [0.45, '#2A3850', 1],
  [1, '#1A2436', 1],
];
const RIM: readonly Stop[] = [
  [0, '#F3F6FA', 1],
  [1, '#AEB9C9', 1],
];
const BEAM: readonly Stop[] = [
  [0, '#FFE9A3', 0.9],
  [1, '#FFE9A3', 0],
];

interface GradientProps {
  readonly id: string;
  readonly x1?: number;
  readonly x2?: number;
  readonly y1: number;
  readonly y2: number;
  readonly stops: readonly Stop[];
}

function Gradient({ id, x1 = 0, x2 = 0, y1, y2, stops }: GradientProps) {
  return (
    <linearGradient id={id} x1={x1} x2={x2} y1={y1} y2={y2} gradientUnits="userSpaceOnUse">
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
      ))}
    </linearGradient>
  );
}
