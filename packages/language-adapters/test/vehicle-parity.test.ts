import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import {
  CLASS_OF,
  FARES,
  OWN_FIELDS,
  OWN_METHODS,
  PRICE_RULE,
  TICKET_BASE,
  TICKET_CLASSES,
  TICKETS,
  Timeline,
  VEHICLE_CLASSES,
  VEHICLE_METHODS,
  VEHICLE_OBJECTS,
  VehicleEngine,
  WHEELS,
  priceCall,
  vehicleCode,
  type VehicleCommand,
  type VehicleObject,
  type VehicleOperation,
  type VehiclesState,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  Car,
  Motorcycle,
  Truck,
  Vehicle,
} from '../../../content/code-examples/inheritance/typescript/vehicles.ts';
import { getLanguageAdapter } from '../src/index.ts';
import {
  JAVA_TIMEOUT,
  announcedError,
  compileJava,
  compileProgram,
  javaProgram,
  removeJava,
  runScenarios,
} from './java.ts';
import { loadJavaScript, runJavaScript } from './javascript.ts';
import * as cs from './csharp.ts';
import { typeCheck } from './type-check.ts';

/**
 * The inheritance lesson shows the vehicle family in the engine of the animation and in every
 * language. These tests give all of them the same requests and compare what each answered, every
 * field of every vehicle, and the classes whose methods ran, in order, because the picture shows
 * the call travelling to them. In Python, Java and C# they also compare which constructor set which
 * field, and in which order the constructors returned.
 */
interface Snapshot {
  readonly wheels: number;
  readonly speed: number;
  readonly cargo?: number;
}

interface Observation {
  readonly accepted: boolean;
  /** The classes whose methods ran, in the order in which they started. */
  readonly ran: readonly string[];
  /** For a new object: each constructor in the order in which it returned, with what it set. */
  readonly built: readonly (readonly [string, readonly string[]])[] | null;
  /** What `honk` returned. */
  readonly said: string | null;
  readonly car: Snapshot | null;
  readonly motorcycle: Snapshot | null;
  readonly truck: Snapshot | null;
}

const examples = resolve(import.meta.dirname, '../../../content/code-examples/inheritance');
const METHODS = VEHICLE_METHODS;

const scenarios: VehicleCommand[][] = [
  // Every vehicle is built, a call travels up to Vehicle and stays in its own class, the truck
  // honks through super and fills up, and the others find no load at all.
  [
    request('truck', 'build'),
    request('car', 'build'),
    request('motorcycle', 'build'),
    request('car', 'accelerate'),
    request('motorcycle', 'accelerate'),
    request('motorcycle', 'accelerate'),
    request('motorcycle', 'accelerate'),
    request('motorcycle', 'accelerate'),
    request('car', 'honk'),
    request('motorcycle', 'honk'),
    request('truck', 'honk'),
    request('car', 'load'),
    request('motorcycle', 'load'),
    request('truck', 'load'),
    request('truck', 'load'),
    request('truck', 'load'),
    request('truck', 'load'),
    request('truck', 'accelerate'),
    request('motorcycle', 'brake'),
    request('motorcycle', 'brake'),
    request('car', 'brake'),
  ],
  // The car and the truck reach their top speed with the step of Vehicle, and stay there.
  [
    request('car', 'build'),
    request('truck', 'build'),
    ...Array.from({ length: 7 }, () => request('car', 'accelerate')),
    ...Array.from({ length: 7 }, () => request('truck', 'accelerate')),
  ],
  ...pseudoRandomScenarios(40, 30),
];

const expected = scenarios.map(runEngine);
const withoutBuilt = ({ built: _built, ...rest }: Observation) => rest;

/** The Java classes of the lesson and the runners of these tests, compiled once for all of them. */
let javaClasses = '';
beforeAll(() => {
  javaClasses = compileJava(
    'inheritance',
    ['vehicles', 'Tickets.java'],
    ['VehicleParityRunner.java', 'TicketParityRunner.java'],
  );
}, JAVA_TIMEOUT);
afterAll(() => {
  removeJava(javaClasses);
});

/**
 * The C# classes of the lesson with the runners of these tests, which reach them through the names
 * of C#: methods with a capital letter, such as `Accelerate`, and private fields with an
 * underscore, such as `_cargo`.
 */
const csharp = getLanguageAdapter('csharp');
let csharpVehicles = '';
let csharpTickets = '';
beforeAll(() => {
  csharpVehicles = cs.compileRunner('inheritance', [], 'VehicleParityRunner', {
    methods: METHODS.map((method) => csharp.member(method)),
    constructors: true,
  });
}, cs.CSHARP_TIMEOUT);
beforeAll(() => {
  csharpTickets = cs.compileRunner('inheritance', ['Tickets.cs'], 'TicketParityRunner', {
    methods: [csharp.member('price')],
  });
}, cs.CSHARP_TIMEOUT);
afterAll(() => {
  for (const runner of [csharpVehicles, csharpTickets])
    if (runner) cs.removeCSharp(dirname(runner));
});

describe('the classes of the inheritance lesson behave like the simulation', () => {
  it('in Python, with the same methods and constructors in the same order', () => {
    const python = getLanguageAdapter('python');
    const input = scenarios.map((scenario) =>
      scenario.map(({ target, type }) => [target, python.identifier(type)]),
    );
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'vehicle_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify(input),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual(expected);
  });

  /**
   * Java reports which class's code ran, and which constructor set which field, because the runner
   * loads the classes with a call written into the start of each method of the lesson, into each
   * constructor before it sets a field and before it returns (`java/Watch.java`).
   */
  it(
    'in Java, with the same methods and constructors in the same order',
    () => {
      const java = getLanguageAdapter('java');
      const input = scenarios.map((scenario) =>
        scenario.map(({ target, type }) => `${target}\t${java.identifier(type)}`),
      );
      expect(runScenarios(javaClasses, 'VehicleParityRunner', input)).toEqual(
        expected.map((observations) => observations.map((observation) => runnerLine(observation))),
      );
    },
    JAVA_TIMEOUT,
  );

  it(
    'in Java, with methods in the same classes as in the simulation',
    () => {
      const java = getLanguageAdapter('java');
      const methods = METHODS.map((method) => java.identifier(method)).join(',');
      const [answers] = runScenarios(javaClasses, 'VehicleParityRunner', [
        VEHICLE_CLASSES.map((name) => `declares\t${name}\t${methods}`),
      ]);
      expect(answers).toEqual(
        VEHICLE_CLASSES.map((name) =>
          OWN_METHODS[name].map((method) => java.identifier(method)).join(','),
        ),
      );
    },
    JAVA_TIMEOUT,
  );

  /**
   * C# reports the same as Java. A tool writes the calls of the reports into copies of the files of
   * the lesson (`csharp/Instrument.cs`), and the runner reaches the classes as a program does.
   */
  it(
    'in C#, with the same methods and constructors in the same order',
    () => {
      const input = scenarios.map((scenario) =>
        scenario.map(
          ({ target, type }) => `${target}\t${type === 'build' ? type : csharp.member(type)}`,
        ),
      );
      const field = (name: string) => csharp.privateMember(name, 'field').replace(/^private /, '');
      expect(cs.runScenarios(csharpVehicles, input)).toEqual(
        expected.map((observations) =>
          observations.map((observation) => runnerLine(observation, field)),
        ),
      );
    },
    cs.CSHARP_TIMEOUT,
  );

  /**
   * In C# a method replaces the one of the class above only when that one is `virtual` and the new
   * one says `override`. These are the methods that each class writes itself.
   */
  it(
    'in C#, with methods in the same classes as in the simulation',
    () => {
      const methods = METHODS.map((method) => csharp.member(method)).join(',');
      const [answers] = cs.runScenarios(csharpVehicles, [
        VEHICLE_CLASSES.map((name) => `declares\t${name}\t${methods}`),
      ]);
      expect(answers).toEqual(
        VEHICLE_CLASSES.map((name) =>
          OWN_METHODS[name].map((method) => csharp.member(method)).join(','),
        ),
      );
    },
    cs.CSHARP_TIMEOUT,
  );

  describe.each([
    [
      'TypeScript',
      (): Promise<VehicleClasses> => Promise.resolve({ Vehicle, Car, Motorcycle, Truck }),
    ],
    ['JavaScript', () => loadJavaScript<VehicleClasses>('inheritance', 'vehicles.js')],
  ])('in %s', (_language, load) => {
    const ran: string[] = [];
    const originals: [object, string, unknown][] = [];
    let classes: VehicleClasses = { Vehicle, Car, Motorcycle, Truck };
    const family = () => [classes.Vehicle, classes.Car, classes.Motorcycle, classes.Truck];

    // Each method of the lesson that a class writes itself reports its class while it runs.
    beforeAll(async () => {
      classes = await load();
      for (const constructor of family()) {
        const prototype: object = constructor.prototype;
        for (const name of METHODS.filter((method) => Object.hasOwn(prototype, method))) {
          const method = Reflect.get(prototype, name) as (...args: unknown[]) => unknown;
          originals.push([prototype, name, method]);
          Reflect.set(prototype, name, function (this: unknown, ...args: unknown[]) {
            ran.push(constructor.name);
            return method.apply(this, args);
          });
        }
      }
    });
    afterAll(() => {
      for (const [prototype, name, method] of originals) Reflect.set(prototype, name, method);
    });

    it('with the same answers, fields and methods', () => {
      expect(scenarios.map((scenario) => runClasses(classes, scenario, ran))).toEqual(
        expected.map((observations) => observations.map(withoutBuilt)),
      );
    });

    it('with methods in the same classes as in the simulation', () => {
      for (const constructor of family()) {
        const own = METHODS.filter((method) => Object.hasOwn(constructor.prototype, method));
        expect(own, constructor.name).toEqual(OWN_METHODS[classOf(constructor.name)]);
      }
    });
  });

  /**
   * A constructor of TypeScript or JavaScript cannot be watched while it runs, so the order is read
   * from the code: each subclass hands its wheels to `super` first and then sets the fields of its
   * own part.
   */
  it.each([
    ['TypeScript', 'typescript/vehicles.ts'],
    ['JavaScript', 'javascript/vehicles.js'],
  ])('in %s, whose constructors set the fields of the picture in its order', (_language, path) => {
    const file = resolve(examples, path);
    const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.ES2023);
    expect(constructorOf(source, 'Vehicle')).toEqual({ super: null, sets: OWN_FIELDS.Vehicle });
    for (const object of VEHICLE_OBJECTS) {
      const name = CLASS_OF[object];
      expect(constructorOf(source, name), name).toEqual({
        super: WHEELS[object],
        sets: OWN_FIELDS[name],
      });
    }
  });

  it('with scenarios that reach every refusal and every call that changes nothing', () => {
    const steps = scenarios.flatMap((scenario) => replay(scenario).steps.slice(1));
    const events = new Set(
      steps.flatMap(({ outcome }) => {
        if (!outcome || outcome.type === 'build') return [];
        if (outcome.status === 'refused') return [`${outcome.target} ${outcome.reason}`];
        const isUnchanged = outcome.change && outcome.change.from === outcome.change.to;
        return isUnchanged ? [`${outcome.target} ${outcome.type} unchanged`] : [];
      }),
    );
    expect([...events].sort()).toEqual([
      'car accelerate unchanged',
      'car brake unchanged',
      'car no-such-method',
      'motorcycle accelerate unchanged',
      'motorcycle brake unchanged',
      'motorcycle no-such-method',
      'truck accelerate unchanged',
      'truck brake unchanged',
      'truck full',
    ]);
  });
});

/**
 * When a learner loads the car, the code panel shows the call and says how each language refuses
 * it. These tests ask the languages themselves.
 */
describe('what the code panel says about loading the car', () => {
  const program = (...commands: VehicleCommand[]) =>
    replay(commands).steps.flatMap((step) => vehicleCode(step).statements);
  const load = [request('car', 'build'), request('car', 'load')];

  it('is what Python does while the program runs', () => {
    const python = getLanguageAdapter('python');
    const [create, refused] = program(...load);
    if (!create || !refused) throw new Error('The car shows no program');
    expect(python.write(refused)).toContain('# raises AttributeError');
    const source = [
      'from vehicles import Car',
      python.write(create),
      'try:',
      `    ${python.write(refused)}`,
      'except AttributeError:',
      '    print("AttributeError")',
      'print(car.speed)',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['AttributeError', '0']);
  });

  it('is what JavaScript does while the program runs', () => {
    const javascript = getLanguageAdapter('javascript');
    const [create, refused] = program(...load);
    if (!create || !refused) throw new Error('The car shows no program');
    expect(javascript.write(refused)).toContain('// throws TypeError');
    const source = [
      'import { Car } from "./vehicles.js";',
      javascript.write(create),
      'try {',
      `  ${javascript.write(refused)}`,
      '} catch (error) {',
      '  console.log(error.constructor.name);',
      '}',
      'console.log(car.speed);',
    ].join('\n');
    const result = runJavaScript('inheritance', source);
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(['TypeError', '0']);
  });

  it('is what the TypeScript compiler reports before the program runs', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = [
      'import { Car, Truck } from "./vehicles.ts";',
      ...program(request('truck', 'build'), request('truck', 'load'), ...load).map((statement) =>
        typescript.write(statement),
      ),
    ];
    const errors = typeCheck(lines.join('\n'), resolve(examples, 'typescript'));
    expect(errors).toHaveLength(1);
    const [error] = errors;
    expect(error?.line).toBe(lines.length - 1);
    expect(lines.at(-1)).toContain(`// error TS${error?.code}: property does not exist`);
  });

  it(
    'is what the Java compiler reports before the program runs',
    () => {
      const java = getLanguageAdapter('java');
      const statements = program(request('truck', 'build'), request('truck', 'load'), ...load);
      const lines = javaProgram(
        ['vehicles.Car', 'vehicles.Truck'],
        statements.map((statement) => java.write(statement)),
      );
      const { errors } = compileProgram(javaClasses, lines);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      // The last statement stands before the brace that closes `main`.
      expect(error?.line).toBe(lines.length - 1);
      const announced = announcedError(lines.at(-2));
      expect(error?.message.slice(0, announced.length)).toBe(announced);
    },
    JAVA_TIMEOUT,
  );

  it(
    'is what the C# compiler reports before the program runs',
    () => {
      const statements = program(request('truck', 'build'), request('truck', 'load'), ...load);
      const lines = cs.csharpProgram(
        ['Vehicles'],
        statements.map((statement) => csharp.write(statement)),
      );
      const { errors, folder } = cs.compileProgram('inheritance', lines);
      cs.removeCSharp(folder);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      expect(error?.line).toBe(lines.length);
      const announced = cs.announcedError(lines.at(-1));
      expect(error?.code).toBe(announced.code);
      expect(error?.message).toContain(announced.text);
    },
    cs.CSHARP_TIMEOUT,
  );
});

/**
 * The pitfall of the code step names the error with which TypeScript and JavaScript refuse a
 * subclass whose constructor never calls super. Each program expects that error, so these tests
 * remove the expectation and ask the language which error it is.
 */
describe('what the pitfall says about a constructor without super', () => {
  it('is the error that the TypeScript compiler reports', () => {
    const folder = resolve(examples, 'typescript');
    const lines = readFileSync(resolve(folder, 'forgot-super-wrong.ts'), 'utf8')
      .split('\n')
      .filter((line) => !line.includes('@ts-expect-error'));
    // The helper checks without the types of Node.js, so the program gets a console at its end.
    const console = 'declare var console: { log(...values: unknown[]): void };';
    const errors = typeCheck([...lines, console].join('\n'), folder);
    expect(errors).toHaveLength(1);
    const [error] = errors;
    expect(lines[error?.line ?? -1]).toContain('constructor() {}');
    for (const locale of ['en', 'ar']) {
      const { explanation } = lessonCode(locale).pitfall;
      expect(explanation.typescript, locale).toContain(`TS${error?.code}`);
      expect(explanation.python, locale).not.toContain('TS');
      expect(explanation.javascript, locale).not.toContain('TS');
      expect(explanation.java, locale).not.toContain('TS');
      expect(explanation.csharp, locale).not.toContain('TS');
    }
  });

  /**
   * A constructor that calls no other constructor starts with `super()`, which Java adds, so the
   * compiler reports the constructor of the bus, and the pitfall says why.
   */
  it(
    'is the error that the Java compiler reports at the constructor without super',
    () => {
      const wrong = readFileSync(resolve(examples, 'java', 'ForgotSuperWrong.java'), 'utf8');
      const lines = wrong.trimEnd().split('\n');
      const { errors } = compileProgram(javaClasses, lines);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      expect(lines[(error?.line ?? 0) - 1]).toContain('Bus() {}');
      expect(error?.message).toBe(
        'constructor Vehicle in class Vehicle cannot be applied to given types;',
      );
      for (const locale of ['en', 'ar']) {
        expect(lessonCode(locale).pitfall.explanation.java, locale).toContain('`super()`');
      }
    },
    JAVA_TIMEOUT,
  );

  /**
   * C# also gives a constructor without an initializer the initializer `base()`, and Vehicle has
   * no constructor without arguments, so the compiler reports the constructor of the bus.
   */
  it(
    'is the error that the C# compiler reports at the constructor without base',
    () => {
      const wrong = resolve(examples, 'csharp', 'ForgotSuperWrong.cs');
      const { errors, folder } = cs.compileCSharp('inheritance', wrong);
      cs.removeCSharp(folder);
      expect(errors).toHaveLength(1);
      const [error] = errors;
      const lines = readFileSync(wrong, 'utf8').split('\n');
      expect(lines[(error?.line ?? 0) - 1]).toContain('public Bus()');
      expect(error?.code).toBe('CS7036');
      expect(error?.message).toBe(
        "There is no argument given that corresponds to the required parameter 'wheels' of 'Vehicle.Vehicle(int)'",
      );
      for (const locale of ['en', 'ar']) {
        const { explanation } = lessonCode(locale).pitfall;
        expect(explanation.csharp, locale).toContain('`base()`');
        expect(explanation.csharp, locale).toContain(error?.code);
      }
    },
    cs.CSHARP_TIMEOUT,
  );

  it('is the error that JavaScript throws while the program runs', () => {
    const wrong = readFileSync(resolve(examples, 'javascript', 'forgot-super-wrong.js'), 'utf8');
    const expectation = 'if (error instanceof ReferenceError) console.log("ReferenceError");';
    expect(wrong).toContain(expectation);
    const result = runJavaScript(
      'inheritance',
      wrong.replace(expectation, 'console.log(error.constructor.name);'),
    );
    expect(result.stderr).toBe('');
    const thrown = result.stdout.trim();
    expect(thrown, 'creating the bus throws an error').toMatch(/^[A-Za-z]+Error$/);
    for (const locale of ['en', 'ar']) {
      expect(lessonCode(locale).pitfall.explanation.javascript, locale).toContain(`\`${thrown}\``);
    }
  });
});

/**
 * The tickets of the transfer step run in the ticket lab as a simulation, and in the lesson as one
 * program per language. These tests run the classes of both programs with every fare of the lab
 * and compare the prices and the `price` methods that ran, in order, because the lab shows the call
 * climbing to them. They also compare which class each one extends and which ones write `price`.
 * The programs print when they run, so the tests keep their classes and drop what they print.
 */
describe('the ticket classes of the transfer behave like the ticket lab', () => {
  const structure = Object.fromEntries(
    TICKETS.map((kind) => {
      const base = TICKET_BASE[kind];
      return [TICKET_CLASSES[kind], [base && TICKET_CLASSES[base], PRICE_RULE[kind] !== null]];
    }),
  );
  const calls = FARES.flatMap((fare) =>
    TICKETS.map((kind) => {
      const { ran, price } = priceCall(kind, fare);
      return { ran: ran.map((owner) => TICKET_CLASSES[owner]), price };
    }),
  );
  const names = TICKETS.map((kind) => TICKET_CLASSES[kind]);

  it('in Python', () => {
    const source = [
      'import contextlib, io, json, sys',
      'program = {"__name__": "tickets"}',
      'with contextlib.redirect_stdout(io.StringIO()):',
      '    exec(compile(open(sys.argv[1]).read(), sys.argv[1], "exec"), program)',
      `classes = [program[name] for name in ${JSON.stringify(names)}]`,
      'structure = {c.__name__: [None if c.__base__ is object else c.__base__.__name__, "price" in vars(c)] for c in classes}',
      'ran = []',
      'def watch(cls):',
      '    method = vars(cls)["price"]',
      '    def watched(self):',
      '        ran.append(cls.__name__)',
      '        return method(self)',
      '    cls.price = watched',
      'for cls in classes:',
      '    if "price" in vars(cls):',
      '        watch(cls)',
      'calls = []',
      `for fare in ${JSON.stringify(FARES)}:`,
      '    program["Ticket"].fare = fare',
      '    for cls in classes:',
      '        ran.clear()',
      '        price = cls().price()',
      '        calls.append({"ran": list(ran), "price": price})',
      'print(json.dumps({"structure": structure, "calls": calls}))',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source, resolve(examples, 'python', 'tickets.py')], {
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ structure, calls });
  });

  const programs = {
    TypeScript: () =>
      ts.transpileModule(readFileSync(resolve(examples, 'typescript', 'tickets.ts'), 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2023 },
      }).outputText,
    JavaScript: () => readFileSync(resolve(examples, 'javascript', 'tickets.js'), 'utf8'),
  };

  /** The requests of the Java and C# runners, and their answers: one line for each request. */
  const requests = [
    ...names.map((name) => `structure\t${name}`),
    ...FARES.flatMap((fare) => names.map((name) => `price\t${fare}\t${name}`)),
  ];
  const answers = [
    ...names.map((name) => (structure[name] ?? []).map(String).join('\t')),
    ...calls.map(({ ran, price }) => `${ran.join(',')}\t${price}`),
  ];

  it(
    'in Java',
    () => {
      expect(runScenarios(javaClasses, 'TicketParityRunner', [requests])).toEqual([answers]);
    },
    JAVA_TIMEOUT,
  );

  it(
    'in C#',
    () => {
      expect(cs.runScenarios(csharpTickets, [requests])).toEqual([answers]);
    },
    cs.CSHARP_TIMEOUT,
  );

  it.each(Object.entries(programs))('in %s', (_language, program) => {
    const classes = runInNewContext(`${program()}\n({ ${names.join(', ')} })`, {
      console: { log: () => undefined },
    }) as Record<string, TicketClass>;
    const ran: string[] = [];
    const own = (ticket: TicketClass) => Object.hasOwn(ticket.prototype, 'price');
    const base = (ticket: TicketClass) => (Object.getPrototypeOf(ticket) as TicketClass).name;
    expect(
      Object.fromEntries(
        names.map((name) => [name, [base(classOf(name)) || null, own(classOf(name))]]),
      ),
    ).toEqual(structure);
    for (const ticket of Object.values(classes).filter(own)) {
      const method = Reflect.get(ticket.prototype, 'price') as (this: unknown) => number;
      Reflect.set(ticket.prototype, 'price', function (this: unknown) {
        ran.push(ticket.name);
        return method.call(this);
      });
    }
    const observed = FARES.flatMap((fare) => {
      classOf('Ticket').fare = fare;
      return names.map((name) => {
        ran.length = 0;
        const price = new (classOf(name))().price();
        return { ran: [...ran], price };
      });
    });
    expect(observed).toEqual(calls);

    function classOf(name: string): TicketClass {
      const ticket = classes[name];
      if (!ticket) throw new Error(`The program of the tickets has no class ${name}`);
      return ticket;
    }
  });
});

interface TicketClass {
  new (): { price(): number };
  readonly name: string;
  readonly prototype: object;
  fare?: number;
}

interface LessonCode {
  readonly code: {
    readonly pitfall: {
      readonly explanation: {
        readonly python: string;
        readonly typescript: string;
        readonly javascript: string;
        readonly java: string;
        readonly csharp: string;
      };
    };
  };
}

function lessonCode(locale: string): LessonCode['code'] {
  const file = resolve(
    import.meta.dirname,
    '../../../content/lessons/inheritance',
    `${locale}.json`,
  );
  return (JSON.parse(readFileSync(file, 'utf8')) as LessonCode).code;
}

function replay(commands: readonly VehicleCommand[]) {
  return Timeline.replay(new VehicleEngine(), commands);
}

function snapshots(state: VehiclesState) {
  const copy = (snapshot: Snapshot | null): Snapshot | null => snapshot && { ...snapshot };
  return { car: copy(state.car), motorcycle: copy(state.motorcycle), truck: copy(state.truck) };
}

function runEngine(scenario: VehicleCommand[]): Observation[] {
  return replay(scenario)
    .steps.slice(1)
    .map(({ state, outcome }) => {
      if (!outcome) throw new Error('A recorded request lost its outcome');
      const isAccepted = outcome.status === 'accepted';
      if (outcome.type === 'build') {
        return {
          accepted: isAccepted,
          ran: [],
          built:
            outcome.status === 'accepted'
              ? outcome.parts.map(({ owner, fields }) => [owner, [...fields]] as const)
              : null,
          said: null,
          ...snapshots(state),
        };
      }
      return {
        accepted: isAccepted,
        ran: [...outcome.ran],
        built: null,
        said:
          outcome.status === 'accepted' && outcome.type === 'honk'
            ? outcome.sounds.map(({ sound }) => sound).join(' ')
            : null,
        ...snapshots(state),
      };
    });
}

/**
 * An observation as the Java and C# runners write it (`java/VehicleParityRunner.java`,
 * `csharp/VehicleParityRunner.cs`): its fields between tabs, lists with commas, each constructor as
 * its class and the fields it set, by the names of the language, and `null` for none.
 */
function runnerLine(
  { accepted, ran, built, said, car, motorcycle, truck }: Observation,
  field: (name: string) => string = (name) => name,
): string {
  const vehicle = (snapshot: Snapshot | null) =>
    snapshot
      ? [snapshot.wheels, snapshot.speed, ...(snapshot.cargo === undefined ? [] : [snapshot.cargo])]
      : null;
  const parts = built
    ?.map(([owner, fields]) => `${owner}:${fields.map((name) => field(name)).join(',')}`)
    .join(' ');
  return [accepted, ran.join(','), parts, said, vehicle(car), vehicle(motorcycle), vehicle(truck)]
    .map((field) => (Array.isArray(field) ? field.join(',') : String(field ?? null)))
    .join('\t');
}

/** The family, which the JavaScript module has with the same names. */
interface VehicleClasses {
  readonly Vehicle: typeof Vehicle;
  readonly Car: typeof Car;
  readonly Motorcycle: typeof Motorcycle;
  readonly Truck: typeof Truck;
}

/** Runs a scenario through the vehicles of TypeScript or of JavaScript. */
function runClasses(
  { Car: CarClass, Motorcycle: MotorcycleClass, Truck: TruckClass }: VehicleClasses,
  scenario: VehicleCommand[],
  ran: string[],
): Omit<Observation, 'built'>[] {
  const constructors = { car: CarClass, motorcycle: MotorcycleClass, truck: TruckClass };
  const vehicles: Record<VehicleObject, Vehicle | null> = {
    car: null,
    motorcycle: null,
    truck: null,
  };
  const snapshot = (vehicle: Vehicle | null): Snapshot | null =>
    vehicle && {
      wheels: vehicle.wheels,
      speed: vehicle.speed,
      ...(vehicle instanceof TruckClass && { cargo: vehicle.cargo }),
    };
  return scenario.map(({ target, type }) => {
    ran.length = 0;
    let accepted = true;
    let said: string | null = null;
    if (type === 'build') {
      vehicles[target] = new constructors[target]();
    } else {
      const result = call(vehicles[target], type);
      if (result === refused) accepted = false;
      else if (type === 'honk') said = String(result);
      else if (type === 'load') accepted = result === true;
    }
    return {
      accepted,
      ran: [...ran],
      said,
      car: snapshot(vehicles.car),
      motorcycle: snapshot(vehicles.motorcycle),
      truck: snapshot(vehicles.truck),
    };
  });
}

const refused = Symbol('refused');

/**
 * The compiler of TypeScript refuses `load` on a car in a program. While the program runs, a method
 * that does not exist is `undefined`, and calling it throws a `TypeError`.
 */
function call(vehicle: Vehicle | null, method: string): unknown {
  try {
    return (Reflect.get(vehicle ?? {}, method) as () => unknown).call(vehicle);
  } catch (error) {
    if (error instanceof TypeError) return refused;
    throw error;
  }
}

/** The class of the simulation with a name, which the tests above take from the code. */
function classOf(name: string) {
  const found = VEHICLE_CLASSES.find((candidate) => candidate === name);
  if (!found) throw new Error(`${name} is not a class of the lesson`);
  return found;
}

/**
 * What the constructor of a class does: the number it hands to `super`, if it calls it, and the
 * private fields it sets afterwards, in order.
 */
function constructorOf(source: ts.SourceFile, className: string) {
  const declaration = source.statements
    .filter(ts.isClassDeclaration)
    .find((candidate) => candidate.name?.text === className);
  const constructor = declaration?.members.find(ts.isConstructorDeclaration);
  if (!constructor?.body) throw new Error(`${className} has no constructor`);
  let handed: number | null = null;
  const sets: string[] = [];
  for (const [index, statement] of constructor.body.statements.entries()) {
    if (!ts.isExpressionStatement(statement)) continue;
    const { expression } = statement;
    if (
      ts.isCallExpression(expression) &&
      expression.expression.kind === ts.SyntaxKind.SuperKeyword
    ) {
      // `super` comes first, so nothing of the object exists before the part of the base class.
      expect(index, `${className} calls super first`).toBe(0);
      const [wheels] = expression.arguments;
      handed = wheels && ts.isNumericLiteral(wheels) ? Number(wheels.text) : null;
    } else if (
      ts.isBinaryExpression(expression) &&
      expression.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(expression.left)
    ) {
      sets.push(expression.left.name.text.replace(/^#/, ''));
    }
  }
  return { super: handed, sets };
}

function request(target: VehicleObject, type: VehicleOperation): VehicleCommand {
  return { target, type };
}

/** Each scenario builds the three vehicles in some order first, because the page does the same. */
function pseudoRandomScenarios(count: number, length: number): VehicleCommand[][] {
  let seed = 23;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  return Array.from({ length: count }, () => {
    // A shuffle of Fisher and Yates.
    const order: VehicleObject[] = [...VEHICLE_OBJECTS];
    for (let index = order.length - 1; index > 0; index -= 1) {
      const other = random(index + 1);
      const [current, swap] = [order[index], order[other]];
      if (current && swap) [order[index], order[other]] = [swap, current];
    }
    return [
      ...order.map((target) => request(target, 'build')),
      ...Array.from({ length }, () => request(pick(VEHICLE_OBJECTS), pick(METHODS))),
    ];
  });
}
