import { describe, expect, it } from 'vitest';
import {
  CAR_OPERATIONS,
  CAR_RULES,
  CarFactoryEngine,
  LOT_CAPACITY,
  PAINT_COLORS,
  Timeline,
  isFactoryCommand,
  type FactoryCommand,
} from '../src/index.ts';

const engine = new CarFactoryEngine();
const run = (...commands: FactoryCommand[]) => Timeline.replay(engine, commands);
const build: FactoryCommand = { type: 'manufacture' };
const onA = (type: (typeof CAR_OPERATIONS)[number]): FactoryCommand => ({ type, carId: 'car-1' });

describe('manufacturing', () => {
  it('begins with a blueprint and no cars', () => {
    expect(engine.initialState.cars).toEqual([]);
  });

  it('builds cars with equal state and different identities', () => {
    const [a, b] = run(build, build).current.state.cars;
    expect(a?.id).not.toBe(b?.id);
    const { id: _idA, serial: _serialA, ...stateA } = a ?? {};
    const { id: _idB, serial: _serialB, ...stateB } = b ?? {};
    expect(stateA).toEqual(stateB);
  });

  it('accepts a color chosen at construction', () => {
    const { cars } = run({ type: 'manufacture', color: 'green' }).current.state;
    expect(cars[0]?.color).toBe('green');
  });

  it('refuses to build beyond the capacity of the lot', () => {
    const full = run(...Array.from({ length: LOT_CAPACITY }, () => build));
    const { state, outcome } = full.dispatch(build).current;
    expect(outcome).toMatchObject({ status: 'refused', reason: 'lot-full' });
    expect(state.cars).toHaveLength(LOT_CAPACITY);
  });

  it('never gives a removed identity to a new car', () => {
    const { cars } = run(build, build, { type: 'remove', carId: 'car-2' }, build).current.state;
    expect(cars.map(({ id }) => id)).toEqual(['car-1', 'car-3']);
  });
});

describe('independence between cars', () => {
  it('changes only the car that received the command', () => {
    const before = run(build, build);
    const untouched = before.current.state.cars[1];
    const after = [onA('start'), onA('accelerate'), onA('brake')].reduce(
      (timeline, command) => timeline.dispatch(command),
      before.dispatch({ type: 'repaint', carId: 'car-1', color: 'blue' }),
    );
    // Reference equality: car B was not merely restored to equal values, it was never touched.
    expect(after.current.state.cars[1]).toBe(untouched);
  });

  it('reports exactly which fields changed', () => {
    expect(run(build, onA('start'), onA('accelerate')).current.outcome).toEqual({
      status: 'accepted',
      carId: 'car-1',
      serial: 1,
      changes: [
        { field: 'speed', from: 0, to: 10 },
        { field: 'fuel', from: 10, to: 9 },
      ],
    });
  });
});

describe('refused commands', () => {
  it('leave the state untouched', () => {
    const before = run(build);
    const after = before.dispatch(onA('accelerate'));
    expect(after.current.outcome).toEqual({
      status: 'refused',
      carId: 'car-1',
      serial: 1,
      reason: 'engine-off',
    });
    expect(after.current.state).toBe(before.current.state);
  });

  it('report a car that does not exist', () => {
    expect(run(onA('start')).current.outcome).toMatchObject({ reason: 'unknown-car' });
  });
});

describe('determinism and invariants', () => {
  it('holds every rule across long pseudo-random sequences, and replays them identically', () => {
    const random = mulberry32(2026);
    const pick = <Item>(items: readonly Item[]): Item =>
      items[Math.floor(random() * items.length)] as Item;

    for (let sequence = 0; sequence < 100; sequence += 1) {
      const commands = Array.from({ length: 60 }, (): FactoryCommand => {
        const carId = pick(['car-1', 'car-2', 'car-3'] as const);
        const type = pick([...CAR_OPERATIONS, 'accelerate', 'manufacture', 'repaint', 'remove']);
        if (type === 'manufacture') return { type };
        if (type === 'repaint') return { type, carId, color: pick(PAINT_COLORS) };
        return { type, carId } as FactoryCommand;
      });
      const timeline = run(...commands);
      for (const { state } of timeline.steps) {
        for (const car of state.cars) {
          expect(car.speed).toBeGreaterThanOrEqual(0);
          expect(car.speed).toBeLessThanOrEqual(CAR_RULES.maxSpeed);
          expect(car.fuel).toBeGreaterThanOrEqual(0);
          expect(car.fuel).toBeLessThanOrEqual(CAR_RULES.tankSize);
          if (!car.engineOn) expect(car.speed).toBe(0);
        }
      }
      expect(run(...commands).steps).toEqual(timeline.steps);
    }
  });
});

describe('validating commands from storage', () => {
  it.each([
    { type: 'manufacture' },
    { type: 'manufacture', color: 'white' },
    { type: 'start', carId: 'car-1' },
    { type: 'repaint', carId: 'car-12', color: 'blue' },
    { type: 'remove', carId: 'car-3' },
  ])('accepts %o', (value) => {
    expect(isFactoryCommand(value)).toBe(true);
  });

  it.each([
    null,
    'start',
    {},
    { type: 'fly', carId: 'car-1' },
    { type: 'start' },
    { type: 'start', carId: 'car-0' },
    { type: 'start', carId: 'truck-1' },
    { type: 'repaint', carId: 'car-1' },
    { type: 'repaint', carId: 'car-1', color: 'plaid' },
    { type: 'manufacture', color: 7 },
  ])('rejects %o', (value) => {
    expect(isFactoryCommand(value)).toBe(false);
  });
});

/** Small seeded generator, so a failure can be reproduced. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
