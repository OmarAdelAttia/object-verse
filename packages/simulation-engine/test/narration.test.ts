import { describe, expect, it } from 'vitest';
import { CarFactoryEngine, Timeline, narrate, type FactoryCommand } from '../src/index.ts';

const engine = new CarFactoryEngine();
const narrateAfter = (...commands: FactoryCommand[]) =>
  narrate(Timeline.replay(engine, commands).current);
const build: FactoryCommand = { type: 'manufacture' };

describe('the text representation', () => {
  it('describes the blueprint before anything is built', () => {
    expect(narrateAfter()).toEqual([{ id: 'blueprint' }]);
  });

  it('names the new car, then the cars that did not change', () => {
    expect(narrateAfter(build)).toEqual([{ id: 'manufactured', car: 'A', color: 'red' }]);
    expect(narrateAfter(build, build)).toEqual([
      { id: 'manufactured', car: 'B', color: 'red' },
      { id: 'unaffected', cars: ['A'] },
    ]);
  });

  it('states every change of an operation', () => {
    const drive: FactoryCommand[] = [
      { type: 'start', carId: 'car-1' },
      { type: 'accelerate', carId: 'car-1' },
    ];
    expect(narrateAfter(build, build, ...drive)).toEqual([
      { id: 'speed-changed', car: 'A', from: 0, to: 10 },
      { id: 'fuel-changed', car: 'A', from: 10, to: 9 },
      { id: 'unaffected', cars: ['B'] },
    ]);
  });

  it('covers starting, switching off, repainting and removal', () => {
    const start: FactoryCommand = { type: 'start', carId: 'car-1' };
    expect(narrateAfter(build, start)).toEqual([{ id: 'started', car: 'A' }]);
    expect(narrateAfter(build, start, { type: 'switch-off', carId: 'car-1' })).toEqual([
      { id: 'switched-off', car: 'A' },
    ]);
    expect(narrateAfter(build, { type: 'repaint', carId: 'car-1', color: 'blue' })).toEqual([
      { id: 'color-changed', car: 'A', from: 'red', to: 'blue' },
    ]);
    expect(narrateAfter(build, build, { type: 'remove', carId: 'car-1' })).toEqual([
      { id: 'removed', car: 'A' },
      { id: 'unaffected', cars: ['B'] },
    ]);
  });

  it('explains why a command was refused', () => {
    expect(narrateAfter(build, { type: 'accelerate', carId: 'car-1' })).toEqual([
      { id: 'refused', car: 'A', reason: 'engine-off' },
    ]);
    expect(narrateAfter({ type: 'start', carId: 'car-9' })).toEqual([
      { id: 'refused', car: null, reason: 'unknown-car' },
    ]);
  });
});
