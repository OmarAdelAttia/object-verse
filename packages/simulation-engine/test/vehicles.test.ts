import { describe, expect, it } from 'vitest';
import {
  FARES,
  NO_CODE,
  TICKETS,
  Timeline,
  VEHICLE_RULES,
  VehicleEngine,
  classesOf,
  isVehicleCommand,
  lookUp,
  narrateVehicles,
  overridden,
  priceCall,
  priceStatement,
  vehicleCode,
  vehicleRegion,
  type VehicleCommand,
  type VehicleObject,
  type VehicleOperation,
} from '../src/index.ts';

const engine = new VehicleEngine();
const run = (...commands: VehicleCommand[]) => Timeline.replay(engine, commands);
const request = (type: VehicleOperation, target: VehicleObject): VehicleCommand => ({
  type,
  target,
});
const build = (target: VehicleObject) => request('build', target);
const times = (count: number, command: VehicleCommand): VehicleCommand[] =>
  Array.from({ length: count }, () => command);

describe('the vehicle engine', () => {
  it('starts with three empty places and simplified rules', () => {
    expect(engine.initialState).toEqual({ car: null, motorcycle: null, truck: null });
    expect(VEHICLE_RULES).toEqual({ topSpeed: 60, step: 10, motorcycleStep: 20, capacity: 3 });
  });

  it('builds each vehicle with the constructor of Vehicle first, then that of the subclass', () => {
    const [, car, truck] = run(build('car'), build('truck')).steps;
    expect(car?.outcome).toEqual({
      status: 'accepted',
      type: 'build',
      target: 'car',
      parts: [
        { owner: 'Vehicle', fields: ['wheels', 'speed'] },
        { owner: 'Car', fields: [] },
      ],
    });
    expect(truck?.outcome).toMatchObject({
      parts: [
        { owner: 'Vehicle', fields: ['wheels', 'speed'] },
        { owner: 'Truck', fields: ['cargo'] },
      ],
    });
    // One object each, with the fields of both classes in it.
    expect(truck?.state).toEqual({
      car: { wheels: 4, speed: 0 },
      motorcycle: null,
      truck: { wheels: 6, speed: 0, cargo: 0 },
    });
    expect(run(build('motorcycle')).current.state.motorcycle).toEqual({ wheels: 2, speed: 0 });
  });

  it('refuses to build a vehicle twice, and calls on one that does not exist', () => {
    const twice = run(build('car'), build('car'));
    expect(twice.current.outcome).toEqual({
      status: 'refused',
      type: 'build',
      target: 'car',
      reason: 'built-already',
    });
    expect(twice.current.state).toBe(twice.steps[1]?.state);
    expect(run(request('honk', 'truck')).current.outcome).toEqual({
      status: 'refused',
      type: 'honk',
      target: 'truck',
      reason: 'not-built',
      searched: [],
      ran: [],
    });
  });

  it('finds an inherited method in the base class when the class of the object has none', () => {
    const { current } = run(build('car'), request('accelerate', 'car'));
    expect(current.outcome).toEqual({
      status: 'accepted',
      type: 'accelerate',
      target: 'car',
      searched: ['Car', 'Vehicle'],
      ran: ['Vehicle'],
      change: { field: 'speed', from: 0, to: 10 },
      sounds: [],
    });
    expect(current.state.car).toEqual({ wheels: 4, speed: 10 });
  });

  it('runs the overriding method of the motorcycle instead of the one of Vehicle', () => {
    const { current } = run(build('motorcycle'), request('accelerate', 'motorcycle'));
    expect(current.outcome).toMatchObject({
      searched: ['Motorcycle'],
      ran: ['Motorcycle'],
      change: { field: 'speed', from: 0, to: 20 },
    });
  });

  it('keeps every vehicle at its top speed, and lets a brake stop it', () => {
    const car = run(build('car'), ...times(7, request('accelerate', 'car')));
    expect(car.steps.map(({ state }) => state.car?.speed ?? null)).toEqual([
      null,
      0,
      10,
      20,
      30,
      40,
      50,
      60,
      60,
    ]);
    expect(car.current.outcome).toMatchObject({
      status: 'accepted',
      change: { from: 60, to: 60 },
    });
    // Nothing changed, so the state is the one of the step before.
    expect(car.current.state).toBe(car.steps.at(-2)?.state);

    const braked = car.dispatch(request('brake', 'car')).dispatch(request('brake', 'car'));
    expect(braked.steps.at(-2)?.outcome).toMatchObject({
      ran: ['Vehicle'],
      change: { field: 'speed', from: 60, to: 0 },
    });
    expect(braked.current.outcome).toMatchObject({ change: { from: 0, to: 0 } });
  });

  it('lets the truck honk with the horn of Vehicle first, through super, and then its own', () => {
    const { steps } = run(
      build('car'),
      build('truck'),
      request('honk', 'car'),
      request('honk', 'truck'),
    );
    expect(steps[3]?.outcome).toMatchObject({
      searched: ['Car', 'Vehicle'],
      ran: ['Vehicle'],
      change: null,
      sounds: [{ sound: 'beep', owner: 'Vehicle' }],
    });
    expect(steps[4]?.outcome).toMatchObject({
      searched: ['Truck'],
      ran: ['Truck', 'Vehicle'],
      sounds: [
        { sound: 'beep', owner: 'Vehicle' },
        { sound: 'toot', owner: 'Truck' },
      ],
    });
  });

  it('loads only the truck, and only as many crates as fit', () => {
    const truck = run(build('truck'), ...times(4, request('load', 'truck')));
    expect(truck.steps.map(({ state }) => state.truck?.cargo ?? null)).toEqual([
      null,
      0,
      1,
      2,
      3,
      3,
    ]);
    expect(truck.current.outcome).toEqual({
      status: 'refused',
      type: 'load',
      target: 'truck',
      reason: 'full',
      searched: ['Truck'],
      ran: ['Truck'],
    });

    const car = run(build('car'), request('load', 'car'));
    expect(car.current.outcome).toEqual({
      status: 'refused',
      type: 'load',
      target: 'car',
      reason: 'no-such-method',
      searched: ['Car', 'Vehicle'],
      ran: [],
    });
    expect(car.current.state).toBe(car.steps[1]?.state);
  });

  it('records frozen states, so the past cannot be edited', () => {
    const { current } = run(build('truck'), request('load', 'truck'));
    expect(Object.isFrozen(current.state)).toBe(true);
    expect(Object.isFrozen(current.state.truck)).toBe(true);
    expect(Object.isFrozen(engine.initialState)).toBe(true);
  });
});

describe('the family of the vehicles', () => {
  it('looks for a method from the class of the object up, and stops where it is written', () => {
    expect(lookUp('car', 'honk')).toEqual({ searched: ['Car', 'Vehicle'], found: 'Vehicle' });
    expect(lookUp('truck', 'honk')).toEqual({ searched: ['Truck'], found: 'Truck' });
    expect(lookUp('motorcycle', 'load')).toEqual({
      searched: ['Motorcycle', 'Vehicle'],
      found: null,
    });
  });

  it('knows which method of a class above a method overrides', () => {
    expect(overridden('Motorcycle', 'accelerate')).toBe('Vehicle');
    expect(overridden('Truck', 'honk')).toBe('Vehicle');
    expect(overridden('Truck', 'load')).toBeNull();
    expect(overridden('Vehicle', 'brake')).toBeNull();
  });

  it('lists the classes of an object from the top down', () => {
    expect(classesOf('car')).toEqual(['Vehicle', 'Car']);
    expect(classesOf('truck')).toEqual(['Vehicle', 'Truck']);
  });
});

describe('saved vehicle commands', () => {
  it('are recognized only with a known request and a known vehicle', () => {
    expect(isVehicleCommand(build('car'))).toBe(true);
    expect(isVehicleCommand(request('load', 'truck'))).toBe(true);
    expect(isVehicleCommand({ type: 'fly', target: 'car' })).toBe(false);
    expect(isVehicleCommand({ type: 'honk', target: 'bus' })).toBe(false);
    expect(isVehicleCommand({ type: 'honk' })).toBe(false);
    expect(isVehicleCommand(null)).toBe(false);
    expect(isVehicleCommand('honk')).toBe(false);
  });
});

describe('the program behind a recording of the vehicles', () => {
  const codeOf = (...commands: VehicleCommand[]) => vehicleCode(run(...commands).current);

  it('is empty before anything is built', () => {
    expect(codeOf()).toBe(NO_CODE);
  });

  it('builds with one constructor call, which marks the part of the subclass', () => {
    expect(codeOf(build('truck'))).toEqual({
      statements: [{ kind: 'create', name: 'truck', type: 'Truck', values: [] }],
      region: 'truck',
    });
    expect(codeOf(build('car'), build('car')).region).toBeNull();
  });

  it('marks the method that ran first, wherever it is written', () => {
    expect(codeOf(build('car'), request('accelerate', 'car'))).toEqual({
      statements: [{ kind: 'call', name: 'car', method: 'accelerate', values: [] }],
      region: 'vehicle-speed',
    });
    expect(codeOf(build('car'), request('brake', 'car')).region).toBe('vehicle-speed');
    expect(codeOf(build('car'), request('honk', 'car')).region).toBe('vehicle-honk');
    expect(codeOf(build('motorcycle'), request('accelerate', 'motorcycle')).region).toBe(
      'motorcycle-accelerate',
    );
    expect(codeOf(build('truck'), request('honk', 'truck')).region).toBe('truck-honk');
    expect(codeOf(build('truck'), ...times(4, request('load', 'truck'))).region).toBe('truck-load');
  });

  it('marks a method that no class writes as missing, and no part of the code', () => {
    expect(codeOf(build('motorcycle'), request('load', 'motorcycle'))).toEqual({
      statements: [
        { kind: 'call', name: 'motorcycle', method: 'load', values: [], isMissing: true },
      ],
      region: null,
    });
    expect(codeOf(request('honk', 'car')).region).toBeNull();
  });

  it('names the parts of the class file after their class and method', () => {
    expect(vehicleRegion('Vehicle', 'accelerate')).toBe('vehicle-speed');
    expect(vehicleRegion('Truck', 'load')).toBe('truck-load');
  });
});

describe('the narration of the vehicles', () => {
  const tell = (...commands: VehicleCommand[]) => narrateVehicles(run(...commands).current);

  it('tells the start and each new vehicle with the fields that its own class sets', () => {
    expect(tell()).toEqual([{ id: 'opened' }]);
    expect(tell(build('car'))).toEqual([{ id: 'built', target: 'car', wheels: 4, own: [] }]);
    expect(tell(build('truck'))).toEqual([
      { id: 'built', target: 'truck', wheels: 6, own: ['cargo'] },
    ]);
  });

  it('tells where a call found its method before what the method did', () => {
    expect(tell(build('car'), request('accelerate', 'car'))).toEqual([
      { id: 'inherited', target: 'car', method: 'accelerate', owner: 'Vehicle' },
      { id: 'faster', target: 'car', from: 0, to: 10 },
    ]);
    expect(tell(build('motorcycle'), request('accelerate', 'motorcycle'))).toEqual([
      { id: 'own', target: 'motorcycle', method: 'accelerate', replaces: 'Vehicle' },
      { id: 'faster', target: 'motorcycle', from: 0, to: 20 },
    ]);
    expect(tell(build('truck'), request('honk', 'truck'))).toEqual([
      { id: 'super', target: 'truck', method: 'honk', base: 'Vehicle' },
      { id: 'honked', target: 'truck', sounds: ['beep', 'toot'] },
    ]);
    expect(tell(build('truck'), request('load', 'truck'))).toEqual([
      { id: 'own', target: 'truck', method: 'load', replaces: null },
      { id: 'loaded', target: 'truck', cargo: 1 },
    ]);
  });

  it('tells calls that change nothing, and those that find no method', () => {
    const top = [build('motorcycle'), ...times(4, request('accelerate', 'motorcycle'))];
    expect(tell(...top).at(-1)).toEqual({ id: 'top-speed', target: 'motorcycle', speed: 60 });
    expect(tell(...top, request('brake', 'motorcycle')).at(-1)).toEqual({
      id: 'stopped',
      target: 'motorcycle',
      from: 60,
    });
    expect(tell(build('car'), request('brake', 'car')).at(-1)).toEqual({
      id: 'standing',
      target: 'car',
    });
    expect(tell(build('truck'), ...times(4, request('load', 'truck')))).toEqual([
      { id: 'own', target: 'truck', method: 'load', replaces: null },
      { id: 'full', target: 'truck', cargo: 3 },
    ]);
    expect(tell(build('car'), request('load', 'car'))).toEqual([
      { id: 'no-such-method', target: 'car', method: 'load' },
    ]);
  });

  it('tells the requests that the page never offers', () => {
    expect(tell(build('car'), build('car'))).toEqual([{ id: 'built-already', target: 'car' }]);
    expect(tell(request('brake', 'car'))).toEqual([{ id: 'not-built', target: 'car' }]);
  });
});

describe('the tickets of the transfer', () => {
  it('gives every ticket its price from the fare in Ticket, except the free one', () => {
    expect(TICKETS.map((kind) => priceCall(kind, 10).price)).toEqual([10, 5, 5, 0]);
    expect(TICKETS.map((kind) => priceCall(kind, 12).price)).toEqual([12, 6, 6, 0]);
    expect(FARES.every((fare) => fare % 2 === 0)).toBe(true);
  });

  it('follows a call two levels up, and through super to the top', () => {
    expect(priceCall('student', 14)).toEqual({
      searched: ['student', 'reduced'],
      ran: ['reduced', 'ticket'],
      price: 7,
    });
    expect(priceCall('reduced', 10)).toMatchObject({
      searched: ['reduced'],
      ran: ['reduced', 'ticket'],
    });
    expect(priceCall('free', 10)).toMatchObject({ searched: ['free'], ran: ['free'] });
    expect(priceCall('ticket', 10)).toMatchObject({ searched: ['ticket'], ran: ['ticket'] });
  });

  it('writes the call that asks a ticket for its price', () => {
    expect(priceStatement('student')).toEqual({
      kind: 'call',
      name: 'student',
      method: 'price',
      values: [],
    });
  });
});
