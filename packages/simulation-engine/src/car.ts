/** Simplified educational rules. They are not a model of a real vehicle. */
export const CAR_RULES = {
  speedStep: 10,
  maxSpeed: 60,
  tankSize: 10,
  fuelPerAcceleration: 1,
} as const;

export const PAINT_COLORS = ['red', 'yellow', 'green', 'blue', 'purple', 'white'] as const;
export type PaintColor = (typeof PAINT_COLORS)[number];
export const DEFAULT_PAINT: PaintColor = 'red';

export type CarId = `car-${number}`;

/** The complete, immutable state of one car at one moment. */
export interface CarSnapshot {
  readonly id: CarId;
  /** Position in the order of manufacture, starting at 1. Never reused. */
  readonly serial: number;
  readonly color: PaintColor;
  readonly engineOn: boolean;
  readonly speed: number;
  readonly fuel: number;
}

export const CAR_FIELDS = ['color', 'engineOn', 'speed', 'fuel'] as const;
export type CarField = (typeof CAR_FIELDS)[number];

export type CarRefusal =
  | 'already-running'
  | 'already-off'
  | 'engine-off'
  | 'fuel-empty'
  | 'max-speed'
  | 'already-stopped'
  | 'same-color'
  | 'not-parked'
  | 'tank-full';

export type CarResponse =
  { readonly accepted: true } | { readonly accepted: false; readonly reason: CarRefusal };

const ACCEPTED: CarResponse = { accepted: true };
const refuse = (reason: CarRefusal): CarResponse => ({ accepted: false, reason });

/**
 * One car on the factory lot.
 *
 * State is private and only changes through methods, so the rules below are invariants: no
 * sequence of calls can produce a negative speed or an overfilled tank.
 */
export class Car {
  readonly serial: number;
  #color: PaintColor;
  #engineOn = false;
  #speed = 0;
  #fuel: number = CAR_RULES.tankSize;

  constructor(serial: number, color: PaintColor = DEFAULT_PAINT) {
    if (!Number.isInteger(serial) || serial < 1) {
      throw new RangeError(`A car needs a positive whole serial number, received ${serial}`);
    }
    this.serial = serial;
    this.#color = color;
  }

  static restore(snapshot: CarSnapshot): Car {
    const { speed, fuel, engineOn } = snapshot;
    if (!isWithin(speed, CAR_RULES.maxSpeed) || !isWithin(fuel, CAR_RULES.tankSize)) {
      throw new RangeError('Snapshot is outside the limits of a valid car');
    }
    if (speed > 0 && !engineOn) {
      throw new RangeError('Snapshot describes a moving car whose engine is off');
    }
    const car = new Car(snapshot.serial, snapshot.color);
    car.#engineOn = engineOn;
    car.#speed = speed;
    car.#fuel = fuel;
    return car;
  }

  get id(): CarId {
    return `car-${this.serial}`;
  }

  snapshot(): CarSnapshot {
    return Object.freeze({
      id: this.id,
      serial: this.serial,
      color: this.#color,
      engineOn: this.#engineOn,
      speed: this.#speed,
      fuel: this.#fuel,
    });
  }

  start(): CarResponse {
    if (this.#engineOn) return refuse('already-running');
    this.#engineOn = true;
    return ACCEPTED;
  }

  switchOff(): CarResponse {
    if (!this.#engineOn) return refuse('already-off');
    if (this.#speed > 0) return refuse('not-parked');
    this.#engineOn = false;
    return ACCEPTED;
  }

  accelerate(): CarResponse {
    if (!this.#engineOn) return refuse('engine-off');
    if (this.#fuel < CAR_RULES.fuelPerAcceleration) return refuse('fuel-empty');
    if (this.#speed >= CAR_RULES.maxSpeed) return refuse('max-speed');
    this.#speed = Math.min(this.#speed + CAR_RULES.speedStep, CAR_RULES.maxSpeed);
    this.#fuel -= CAR_RULES.fuelPerAcceleration;
    return ACCEPTED;
  }

  brake(): CarResponse {
    if (this.#speed === 0) return refuse('already-stopped');
    this.#speed = Math.max(this.#speed - CAR_RULES.speedStep, 0);
    return ACCEPTED;
  }

  repaint(color: PaintColor): CarResponse {
    if (color === this.#color) return refuse('same-color');
    this.#color = color;
    return ACCEPTED;
  }

  refuel(): CarResponse {
    if (this.#speed > 0) return refuse('not-parked');
    if (this.#fuel === CAR_RULES.tankSize) return refuse('tank-full');
    this.#fuel = CAR_RULES.tankSize;
    return ACCEPTED;
  }
}

/** The letter painted on the nameplate: 1 → A, 2 → B, 27 → AA. */
export function carLetter(serial: number): string {
  let remaining = serial;
  let letters = '';
  while (remaining > 0) {
    const offset = (remaining - 1) % 26;
    letters = String.fromCharCode(65 + offset) + letters;
    remaining = Math.floor((remaining - 1) / 26);
  }
  return letters;
}

function isWithin(value: number, max: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= max;
}
