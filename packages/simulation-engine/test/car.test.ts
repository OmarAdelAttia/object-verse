import { describe, expect, it } from 'vitest';
import { CAR_RULES, Car, carLetter, type CarSnapshot } from '../src/index.ts';

const running = (overrides: Partial<CarSnapshot> = {}): Car =>
  Car.restore({
    id: 'car-1',
    serial: 1,
    color: 'red',
    engineOn: true,
    speed: 0,
    fuel: CAR_RULES.tankSize,
    ...overrides,
  });

describe('a new car', () => {
  it('leaves the factory parked, switched off and full of fuel', () => {
    expect(new Car(1).snapshot()).toEqual({
      id: 'car-1',
      serial: 1,
      color: 'red',
      engineOn: false,
      speed: 0,
      fuel: 10,
    });
  });

  it.each([0, -1, 1.5, Number.NaN])('rejects %s as a serial number', (serial) => {
    expect(() => new Car(serial)).toThrow(RangeError);
  });

  it('hands out frozen snapshots, so recorded history cannot be edited', () => {
    expect(Object.isFrozen(new Car(1).snapshot())).toBe(true);
  });
});

describe('the engine', () => {
  it('starts once', () => {
    const car = new Car(1);
    expect(car.start()).toEqual({ accepted: true });
    expect(car.snapshot().engineOn).toBe(true);
    expect(car.start()).toEqual({ accepted: false, reason: 'already-running' });
  });

  it('switches off only when the car is parked', () => {
    const car = running({ speed: 10 });
    expect(car.switchOff()).toEqual({ accepted: false, reason: 'not-parked' });
    car.brake();
    expect(car.switchOff()).toEqual({ accepted: true });
    expect(car.switchOff()).toEqual({ accepted: false, reason: 'already-off' });
  });
});

describe('accelerating', () => {
  it('adds 10 km/h and uses one unit of fuel', () => {
    const car = running();
    expect(car.accelerate()).toEqual({ accepted: true });
    expect(car.snapshot()).toMatchObject({ speed: 10, fuel: 9 });
  });

  it('is refused while the engine is off', () => {
    const car = new Car(1);
    expect(car.accelerate()).toEqual({ accepted: false, reason: 'engine-off' });
    expect(car.snapshot()).toMatchObject({ speed: 0, fuel: 10 });
  });

  it('uses the last unit of fuel and is then refused', () => {
    const car = running({ fuel: 1 });
    expect(car.accelerate().accepted).toBe(true);
    expect(car.snapshot()).toMatchObject({ speed: 10, fuel: 0 });
    expect(car.accelerate()).toEqual({ accepted: false, reason: 'fuel-empty' });
    expect(car.snapshot()).toMatchObject({ speed: 10, fuel: 0 });
  });

  it('reaches the maximum speed exactly and goes no further', () => {
    const car = running({ speed: CAR_RULES.maxSpeed - CAR_RULES.speedStep });
    expect(car.accelerate().accepted).toBe(true);
    expect(car.snapshot()).toMatchObject({ speed: CAR_RULES.maxSpeed, fuel: 9 });
    expect(car.accelerate()).toEqual({ accepted: false, reason: 'max-speed' });
    expect(car.snapshot()).toMatchObject({ speed: CAR_RULES.maxSpeed, fuel: 9 });
  });
});

describe('braking', () => {
  it('removes 10 km/h without using fuel', () => {
    const car = running({ speed: 20, fuel: 8 });
    expect(car.brake().accepted).toBe(true);
    expect(car.snapshot()).toMatchObject({ speed: 10, fuel: 8 });
  });

  it('never goes below zero, even from a speed smaller than one step', () => {
    const car = running({ speed: 5 });
    car.brake();
    expect(car.snapshot().speed).toBe(0);
    expect(car.brake()).toEqual({ accepted: false, reason: 'already-stopped' });
    expect(car.snapshot().speed).toBe(0);
  });
});

describe('refuelling', () => {
  it('fills the tank of a parked car', () => {
    const car = running({ fuel: 0 });
    expect(car.refuel().accepted).toBe(true);
    expect(car.snapshot().fuel).toBe(CAR_RULES.tankSize);
  });

  it('is refused while moving and when the tank is already full', () => {
    expect(running({ speed: 10, fuel: 3 }).refuel()).toEqual({
      accepted: false,
      reason: 'not-parked',
    });
    expect(running().refuel()).toEqual({ accepted: false, reason: 'tank-full' });
  });
});

describe('repainting', () => {
  it('changes the color and nothing else', () => {
    const car = running({ speed: 30, fuel: 4 });
    expect(car.repaint('blue').accepted).toBe(true);
    expect(car.snapshot()).toMatchObject({ color: 'blue', speed: 30, fuel: 4, engineOn: true });
  });

  it('is refused when the car already has that color', () => {
    expect(new Car(1, 'green').repaint('green')).toEqual({ accepted: false, reason: 'same-color' });
  });
});

describe('restoring a snapshot', () => {
  it('reproduces the car', () => {
    const original = running({ speed: 40, fuel: 2, color: 'purple' }).snapshot();
    expect(Car.restore(original).snapshot()).toEqual(original);
  });

  it.each([{ speed: -10 }, { speed: 70 }, { fuel: -1 }, { fuel: 11 }, { speed: 2.5 }])(
    'rejects the impossible state %o',
    (overrides) => {
      expect(() => running(overrides)).toThrow(RangeError);
    },
  );

  it('rejects a moving car whose engine is off', () => {
    expect(() => running({ engineOn: false, speed: 10 })).toThrow(RangeError);
  });
});

it.each([
  [1, 'A'],
  [2, 'B'],
  [26, 'Z'],
  [27, 'AA'],
  [53, 'BA'],
])('names car number %i "%s"', (serial, letter) => {
  expect(carLetter(serial)).toBe(letter);
});
