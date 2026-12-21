import { describe, expect, it } from 'vitest';
import { Spring } from '@/features/visualizer/spring.ts';

/** Lets time pass in frames of equal length and returns every position on the way. */
function watch(spring: Spring, seconds: number, framesPerSecond: number): number[] {
  return Array.from({ length: Math.round(seconds * framesPerSecond) }, () => {
    spring.advance(1 / framesPerSecond);
    return spring.position;
  });
}

const pulledTo = (target: number, spring: Spring): Spring => Object.assign(spring, { target });

describe('Spring', () => {
  it('rests where it starts', () => {
    const spring = new Spring(50, 15, 40);
    spring.advance(1);
    expect(spring.position).toBe(40);
    expect(spring.isStill).toBe(true);
  });

  it('reaches its target without passing it when it is damped strongly', () => {
    const positions = watch(pulledTo(60, new Spring(50, 15)), 3, 60);
    expect(Math.max(...positions)).toBeLessThanOrEqual(60);
    expect(positions.at(-1)).toBeCloseTo(60, 2);
  });

  it('swings past its target when it is damped weakly', () => {
    const positions = watch(pulledTo(1, new Spring(170, 9)), 3, 60);
    expect(Math.max(...positions)).toBeGreaterThan(1.2);
    expect(positions.at(-1)).toBeCloseTo(1, 2);
  });

  it('moves alike on slow and on fast screens', () => {
    const after = (framesPerSecond: number) =>
      watch(pulledTo(60, new Spring(50, 15)), 0.4, framesPerSecond).at(-1)!;
    expect(after(30)).toBeCloseTo(after(120), 1);
    expect(after(60)).toBeCloseTo(after(120), 1);
  });

  it('says when nothing is left to see', () => {
    const spring = pulledTo(1, new Spring(170, 9));
    spring.advance(0.1);
    expect(spring.isStill).toBe(false);
    watch(spring, 3, 60);
    expect(spring.isStill).toBe(true);
  });

  it('can jump, which leaves no movement behind', () => {
    const spring = pulledTo(60, new Spring(50, 15));
    spring.advance(0.2);
    spring.jumpTo(10);
    spring.advance(1);
    expect(spring.position).toBe(10);
  });

  it('stands still while no time passes', () => {
    const spring = pulledTo(60, new Spring(50, 15));
    spring.advance(0);
    expect(spring.position).toBe(0);
  });
});
