import { describe, expect, it } from 'vitest';
import { CarFactoryEngine, Timeline, type FactoryCommand } from '../src/index.ts';

const engine = new CarFactoryEngine();
const commands: FactoryCommand[] = [
  { type: 'manufacture' },
  { type: 'manufacture' },
  { type: 'start', carId: 'car-1' },
  { type: 'accelerate', carId: 'car-1' },
];
const recorded = () => Timeline.replay(engine, commands);

describe('recording', () => {
  it('starts with one step and nowhere to go', () => {
    const timeline = Timeline.begin(engine);
    expect(timeline.steps).toHaveLength(1);
    expect(timeline.isAtStart && timeline.isAtEnd).toBe(true);
    expect(timeline.commands).toEqual([]);
  });

  it('adds one step per command and follows the newest', () => {
    const timeline = recorded();
    expect(timeline.steps).toHaveLength(5);
    expect(timeline.cursor).toBe(4);
    expect(timeline.commands).toEqual(commands);
  });

  it('does not modify the timeline it was called on', () => {
    const original = recorded();
    original.dispatch({ type: 'brake', carId: 'car-1' });
    expect(original.steps).toHaveLength(5);
  });
});

describe('time travel', () => {
  it('returns to the very same states however often it moves', () => {
    const original = recorded();
    let timeline = original;
    for (let lap = 0; lap < 25; lap += 1) {
      while (!timeline.isAtStart) timeline = timeline.previous();
      while (!timeline.isAtEnd) timeline = timeline.next();
    }
    expect(timeline.current).toBe(original.current);
  });

  it('stops at both ends instead of running past them', () => {
    expect(recorded().next().cursor).toBe(4);
    expect(recorded().rewind().previous().cursor).toBe(0);
  });

  it.each([
    [-5, 0],
    [99, 4],
    [2.9, 2],
    [Number.NaN, 0],
  ])('treats a request for step %s as step %i', (requested, expected) => {
    expect(recorded().seek(requested).cursor).toBe(expected);
  });

  it('replaces the future when a new command is run from the past', () => {
    const timeline = recorded().seek(2).dispatch({ type: 'start', carId: 'car-2' });
    expect(timeline.steps).toHaveLength(4);
    expect(timeline.commands.at(-1)).toEqual({ type: 'start', carId: 'car-2' });
    expect(timeline.current.state.cars.map((car) => car.engineOn)).toEqual([false, true]);
  });
});

it('restores a saved session at the saved position', () => {
  const restored = Timeline.replay(engine, commands, 3);
  expect(restored.cursor).toBe(3);
  expect(restored.steps).toEqual(recorded().steps);
});
