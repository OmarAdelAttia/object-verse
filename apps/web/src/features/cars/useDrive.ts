import { useEffect, useRef, type RefObject } from 'react';
import { Spring } from '@/features/visualizer/spring.ts';
import { CAR_VIEWBOX, WHEEL } from './carGeometry.ts';

/** Drawing units per second for each km/h. Slower than reality, so the eye can follow. */
const UNITS_PER_KMH = 9;
/** Distance after which road and skyline look the same again, in drawing units. */
const ROAD_PERIOD = 48;
const SKYLINE_PERIOD = CAR_VIEWBOX.width;
/** The skyline is far away, so it passes more slowly (parallax). */
const SKYLINE_RATE = 0.12;

const DEGREES_PER_UNIT = 360 / (2 * Math.PI * WHEEL.radius);
const LONGEST_FRAME_SECONDS = 0.05;
/** Below this speed, in km/h, a braking car counts as standing still. */
const STANDSTILL = 0.05;

/** Degrees the body leans: it rises at the front when accelerating and dips when braking. */
const LEAN = { accelerating: -1.7, braking: 1.5, seconds: 0.19 };

/** The parts of a car that move. */
export interface MovingCarParts {
  readonly bodyRef: RefObject<SVGGElement | null>;
  readonly rearWheelRef: RefObject<SVGGElement | null>;
  readonly frontWheelRef: RefObject<SVGGElement | null>;
}

interface Drive extends MovingCarParts {
  readonly skylineRef: RefObject<HTMLDivElement | null>;
  readonly roadRef: RefObject<HTMLDivElement | null>;
}

/** CarScene.module.scss defines `--unit` as a hundredth of the width of the picture. */
const shiftBy = (units: number): string =>
  `translateX(calc(${(-units / CAR_VIEWBOX.width) * 100} * var(--unit)))`;

const turnBy = (degrees: number): string => `rotate(${degrees}deg)`;

/**
 * Turns a speed into movement. One distance drives the wheels and the road together, so a wheel
 * always rolls exactly as far as the road passes beneath it.
 *
 * This is presentation only. The simulation never reads anything back from it, and React does not
 * render again for a frame.
 */
export function useDrive(speed: number, isMoving: boolean): Drive {
  const skylineRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<SVGGElement>(null);
  const rearWheelRef = useRef<SVGGElement>(null);
  const frontWheelRef = useRef<SVGGElement>(null);

  const distance = useRef(0);
  const velocity = useRef(new Spring(50, 15, isMoving ? speed : 0));
  const pitch = useRef(new Spring(170, 9));
  const previousSpeed = useRef(speed);
  const previousFrame = useRef(0);

  useEffect(() => {
    const change = speed - previousSpeed.current;
    previousSpeed.current = speed;

    const draw = () => {
      const move = (part: RefObject<HTMLElement | SVGElement | null>, transform: string) =>
        part.current?.style.setProperty('transform', transform);
      const wheelTurn = turnBy((distance.current * DEGREES_PER_UNIT) % 360);
      move(skylineRef, shiftBy((distance.current * SKYLINE_RATE) % SKYLINE_PERIOD));
      move(roadRef, shiftBy(distance.current % ROAD_PERIOD));
      move(bodyRef, turnBy(pitch.current.position));
      move(rearWheelRef, wheelTurn);
      move(frontWheelRef, wheelTurn);
    };

    if (!isMoving) {
      velocity.current.jumpTo(0);
      pitch.current.jumpTo(0);
      draw();
      return;
    }

    velocity.current.target = speed;
    if (change !== 0) pitch.current.target = change > 0 ? LEAN.accelerating : LEAN.braking;
    let secondsLeaning = 0;
    let request = 0;

    // A parked car asks for no more frames, so that an open lesson does not drain a battery.
    const isParked = () =>
      speed === 0 && velocity.current.position < STANDSTILL && pitch.current.isStill;

    const advance = (now: number) => {
      const seconds = Math.min((now - previousFrame.current) / 1000, LONGEST_FRAME_SECONDS);
      previousFrame.current = now;
      secondsLeaning += seconds;
      if (secondsLeaning >= LEAN.seconds) pitch.current.target = 0;
      pitch.current.advance(seconds);
      velocity.current.advance(seconds);
      distance.current += Math.max(0, velocity.current.position) * UNITS_PER_KMH * seconds;
      draw();
      if (!isParked()) request = requestAnimationFrame(advance);
    };
    if (!isParked()) request = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(request);
  }, [speed, isMoving]);

  return { skylineRef, roadRef, bodyRef, rearWheelRef, frontWheelRef };
}
