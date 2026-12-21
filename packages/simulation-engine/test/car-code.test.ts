import { describe, expect, it } from 'vitest';
import { CarFactoryEngine, NO_CODE, Timeline, carCode, type FactoryCommand } from '../src/index.ts';

const build: FactoryCommand = { type: 'manufacture' };
const run = (...commands: FactoryCommand[]) =>
  Timeline.replay(new CarFactoryEngine(), commands).steps.map(carCode);

describe('the program behind a recording of cars', () => {
  it('links every command to the part of the class that runs', () => {
    const regions = run(
      build,
      { type: 'manufacture', color: 'blue' },
      { type: 'start', carId: 'car-1' },
      { type: 'repaint', carId: 'car-2', color: 'green' },
      { type: 'switch-off', carId: 'car-1' },
      { type: 'remove', carId: 'car-1' },
    ).map(({ region }) => region);
    expect(regions).toEqual([
      null,
      'constructor',
      'constructor',
      'start',
      'repaint',
      'switch-off',
      null,
    ]);
  });

  it('writes one statement for each step, about the car that was used', () => {
    const steps = run(
      { type: 'manufacture', color: 'blue' },
      { type: 'repaint', carId: 'car-1', color: 'green' },
      { type: 'remove', carId: 'car-1' },
    );
    expect(steps.flatMap(({ statements }) => statements)).toEqual([
      { kind: 'create', name: 'car-A', type: 'Car', values: ['blue'] },
      { kind: 'call', name: 'car-A', method: 'repaint', values: ['green'] },
      { kind: 'forget', name: 'car-A' },
    ]);
  });

  it('runs a method that then refuses, because the object decides and not the caller', () => {
    expect(run(build, { type: 'accelerate', carId: 'car-1' }).at(-1)).toMatchObject({
      region: 'accelerate',
      statements: [{ method: 'accelerate' }],
    });
  });

  it('runs no code when the lot is full, because no constructor is called', () => {
    expect(run(build, build, build, build, build).at(-1)).toEqual(NO_CODE);
    expect(run(build, { type: 'start', carId: 'car-9' }).at(-1)).toEqual(NO_CODE);
  });
});
