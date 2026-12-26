import { getLanguageAdapter } from '@objectverse/language-adapters';
import {
  Timeline,
  VEHICLE_RULES,
  VehicleEngine,
  type VehicleCommand,
  type VehicleObject,
  type VehicleOperation,
  type VehicleStep,
} from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import { atBeats } from '@/features/visualizer/beats.ts';
import {
  classHeader,
  constructorCode,
  fieldCode,
  methodCode,
  methodKind,
  objectOf,
  requestCode,
  traceOf,
} from '@/features/lessons/inheritance/familyPicture.ts';
import { tasksAchievedBy, vehicleSimulation } from '@/features/lessons/inheritance/session.ts';

const engine = new VehicleEngine();
/** The step after a few requests, as the lesson records it. */
const after = (...commands: VehicleCommand[]): VehicleStep =>
  Timeline.replay(engine, commands).current;

const command = (type: VehicleOperation, target: VehicleObject): VehicleCommand => ({
  type,
  target,
});
const build = (target: VehicleObject) => command('build', target);
const accelerate = (target: VehicleObject) => command('accelerate', target);
const honk = (target: VehicleObject) => command('honk', target);
const load = (target: VehicleObject) => command('load', target);
/** As many crates as the bed of the truck holds. */
const fullBed = () => Array.from({ length: VEHICLE_RULES.capacity }, () => load('truck'));

describe('the way of a request through the family', () => {
  it('has no way before the first request, nor for one that the page never offers', () => {
    expect(traceOf(after())).toBeNull();
    expect(traceOf(after(build('car'), build('car')))).toBeNull();
    expect(traceOf(after(honk('car')))).toBeNull();
  });

  it('builds an object in its own class first, which hands over to Vehicle at once', () => {
    expect(traceOf(after(build('truck')))).toEqual({
      object: 'truck',
      method: null,
      looks: [
        { owner: 'Truck', at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      misses: [],
      ran: [
        { owner: 'Truck', at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      replaced: null,
      climbAt: 1,
      effectAt: 3,
    });
  });

  it('climbs to Vehicle for a method that the car does not write', () => {
    expect(traceOf(after(build('car'), accelerate('car')))).toEqual({
      object: 'car',
      method: 'accelerate',
      looks: [
        { owner: 'Car', at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      misses: [{ owner: 'Car', at: 1 }],
      ran: [{ owner: 'Vehicle', at: 3 }],
      replaced: null,
      climbAt: 1,
      effectAt: 4,
    });
  });

  it('stops in the motorcycle, whose own accelerate replaces the one of Vehicle', () => {
    expect(traceOf(after(build('motorcycle'), accelerate('motorcycle')))).toEqual({
      object: 'motorcycle',
      method: 'accelerate',
      looks: [{ owner: 'Motorcycle', at: 0 }],
      misses: [],
      ran: [{ owner: 'Motorcycle', at: 1 }],
      replaced: 'Vehicle',
      climbAt: null,
      effectAt: 2,
    });
  });

  it('reaches Vehicle with super from the horn of the truck, without looking on the way', () => {
    expect(traceOf(after(build('truck'), honk('truck')))).toEqual({
      object: 'truck',
      method: 'honk',
      looks: [
        { owner: 'Truck', at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      misses: [],
      ran: [
        { owner: 'Truck', at: 1 },
        { owner: 'Vehicle', at: 2 },
      ],
      replaced: null,
      climbAt: 1,
      effectAt: 3,
    });
  });

  it('says in every class that a method is not there when no class writes it', () => {
    expect(traceOf(after(build('car'), load('car')))).toEqual({
      object: 'car',
      method: 'load',
      looks: [
        { owner: 'Car', at: 0 },
        { owner: 'Vehicle', at: 2 },
      ],
      misses: [
        { owner: 'Car', at: 1 },
        { owner: 'Vehicle', at: 3 },
      ],
      ran: [],
      replaced: null,
      climbAt: 1,
      effectAt: 4,
    });
  });

  it('finds load in the truck also when its bed is full', () => {
    const trace = traceOf(after(build('truck'), ...fullBed(), load('truck')));
    expect(trace?.ran).toEqual([{ owner: 'Truck', at: 1 }]);
    expect(trace?.replaced).toBeNull();
    expect(trace?.effectAt).toBe(2);
  });

  it('places only the beats that a part has', () => {
    expect(atBeats({ look: 0, miss: null, ran: undefined })).toEqual({ '--look': 0 });
    expect(atBeats({ look: null })).toBeUndefined();
  });
});

describe('the blueprints of the family', () => {
  it('tells a method that replaces, one that extends and one that is new', () => {
    expect(methodKind('Motorcycle', 'accelerate')).toBe('replaces');
    expect(methodKind('Truck', 'honk')).toBe('extends');
    expect(methodKind('Truck', 'load')).toBe('new');
  });

  it('knows the object of each subclass, and that Vehicle has none', () => {
    expect(objectOf('Truck')).toBe('truck');
    expect(objectOf('Vehicle')).toBeNull();
  });
});

describe('the code of the family', () => {
  const python = getLanguageAdapter('python');
  const typescript = getLanguageAdapter('typescript');
  const javascript = getLanguageAdapter('javascript');

  it('starts a class as each language does', () => {
    expect(classHeader(python, 'Vehicle')).toBe('class Vehicle:');
    expect(classHeader(python, 'Truck')).toBe('class Truck(Vehicle):');
    expect(classHeader(typescript, 'Vehicle')).toBe('class Vehicle {');
    expect(classHeader(typescript, 'Truck')).toBe('class Truck extends Vehicle {');
    expect(classHeader(javascript, 'Truck')).toBe('class Truck extends Vehicle {');
  });

  it('shows the constructor of Vehicle, and the call with which a subclass hands it the wheels', () => {
    expect(constructorCode(python, 'Vehicle')).toBe('__init__(self, wheels)');
    expect(constructorCode(typescript, 'Vehicle')).toBe('constructor(wheels)');
    expect(constructorCode(javascript, 'Vehicle')).toBe('constructor(wheels)');
    expect(constructorCode(python, 'Motorcycle')).toBe('super().__init__(2)');
    expect(constructorCode(typescript, 'Truck')).toBe('super(6)');
    expect(constructorCode(javascript, 'Motorcycle')).toBe('super(2)');
  });

  it('writes private fields and methods as each language does', () => {
    expect(fieldCode(python, 'speed')).toBe('_speed');
    expect(fieldCode(typescript, 'cargo')).toBe('#cargo');
    expect(fieldCode(javascript, 'cargo')).toBe('#cargo');
    expect(methodCode(python, 'honk')).toBe('honk()');
    expect(methodCode(javascript, 'honk')).toBe('honk()');
  });

  it('writes a button as a constructor call or as a method call', () => {
    expect(requestCode(python, build('truck'))).toBe('Truck()');
    expect(requestCode(typescript, build('truck'))).toBe('new Truck()');
    expect(requestCode(typescript, honk('car'))).toBe('car.honk()');
    expect(requestCode(javascript, build('truck'))).toBe('new Truck()');
  });
});

describe('the tasks of the lesson', () => {
  it.each([
    ['building the car', [build('car')], ['build-car']],
    ['building the car a second time', [build('car'), build('car')], []],
    ['the car accelerating', [build('car'), accelerate('car')], ['accelerate-car']],
    [
      'the car at its top speed',
      [build('car'), ...Array.from({ length: 7 }, () => accelerate('car'))],
      ['accelerate-car'],
    ],
    ['the motorcycle accelerating', [build('motorcycle'), accelerate('motorcycle')], []],
    ['the car honking', [build('car'), honk('car')], ['honk-car']],
    ['the motorcycle honking', [build('motorcycle'), honk('motorcycle')], []],
    ['the truck honking', [build('truck'), honk('truck')], ['honk-truck']],
    ['a crate on the truck', [build('truck'), load('truck')], ['load-truck']],
    ['a crate on a full truck', [build('truck'), ...fullBed(), load('truck')], []],
    ['a crate for the car', [build('car'), load('car')], ['load-other']],
    ['a crate for the motorcycle', [build('motorcycle'), load('motorcycle')], ['load-other']],
    ['a call on a car that is not built', [honk('car')], []],
    ['braking', [build('car'), command('brake', 'car')], []],
  ] as const)('counts %s', (_, commands, tasks) => {
    expect(tasksAchievedBy(after(...commands))).toEqual(tasks);
  });

  it('counts nothing before the first request', () => {
    expect(tasksAchievedBy(after())).toEqual([]);
  });

  it('has a task for every task of the outline, and no other', () => {
    // The tasks of the replay step are done on the timeline, not by the vehicles.
    const outlined = vehicleSimulation.outline.steps.flatMap((step) =>
      step.kind === 'workbench' ? (step.tasks ?? []) : [],
    );
    const achieved = Timeline.replay(engine, vehicleSimulation.exampleRun).steps.flatMap(
      tasksAchievedBy,
    );
    expect([...new Set(achieved)].sort()).toEqual([...outlined].sort());
  });
});

describe('the example and the prediction', () => {
  it('builds the family and makes one call of each kind, one of which finds no method', () => {
    const { steps } = Timeline.replay(engine, vehicleSimulation.exampleRun);
    const refusals = steps.flatMap(({ outcome }) =>
      outcome?.status === 'refused' ? [`${outcome.target}:${outcome.reason}`] : [],
    );
    expect(refusals).toEqual(['car:no-such-method']);
    const ways = steps.flatMap((step) => {
      const trace = traceOf(step);
      return trace?.method ? [trace.ran.map(({ owner }) => owner).join('+') || 'none'] : [];
    });
    expect(ways).toEqual(['Vehicle', 'Vehicle', 'Motorcycle', 'Truck+Vehicle', 'Truck', 'none']);
    expect(steps.at(-1)?.state).toEqual({
      car: { wheels: 4, speed: 10 },
      motorcycle: { wheels: 2, speed: 20 },
      truck: { wheels: 6, speed: 0, cargo: 1 },
    });
  });

  it('asks about the motorcycle only while all three answers lead to different speeds', () => {
    const { prediction } = vehicleSimulation;
    expect(prediction.setup).toEqual([build('motorcycle')]);
    expect(prediction.isReady(after().state)).toBe(false);
    expect(prediction.isReady(after(build('motorcycle')).state)).toBe(true);
    expect(prediction.isReady(after(build('motorcycle'), accelerate('motorcycle')).state)).toBe(
      true,
    );
    // From 40 km/h, the wrong answer of 30 km/h more would stop at the top speed of 60.
    expect(
      prediction.isReady(
        after(build('motorcycle'), accelerate('motorcycle'), accelerate('motorcycle')).state,
      ),
    ).toBe(false);
    expect(after(build('motorcycle'), prediction.event).outcome).toEqual({
      status: 'accepted',
      type: 'accelerate',
      target: 'motorcycle',
      searched: ['Motorcycle'],
      ran: ['Motorcycle'],
      change: { field: 'speed', from: 0, to: 20 },
      sounds: [],
    });
  });
});
