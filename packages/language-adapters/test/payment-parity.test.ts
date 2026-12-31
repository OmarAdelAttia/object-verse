import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import {
  MEDIA_CLASSES,
  MEDIA_ITEMS,
  OPENING_PAYMENTS,
  PAYMENT_BASE_OF,
  PAYMENT_CLASS_OF,
  PAYMENT_CLASSES,
  PAYMENT_OBJECTS,
  PAYMENT_RULES,
  PLAY_RETURNS,
  PLAY_WAY,
  PaymentEngine,
  STARTING_MONEY,
  Timeline,
  handedFor,
  payReturned,
  paymentCode,
  playCall,
  type MediaKind,
  type PaymentClass,
  type PaymentCommand,
  type PaymentObject,
  type PaymentsState,
} from '@objectverse/simulation-engine';
import ts from 'typescript';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  BankTransfer,
  Card,
  Cash,
  InstantTransfer,
  Wallet,
  checkout,
  type PaymentMethod,
} from '../../../content/code-examples/polymorphism/typescript/payments.ts';
import { getLanguageAdapter } from '../src/index.ts';
import {
  JAVA_TIMEOUT,
  compileJava,
  compileProgram,
  javaProgram,
  removeJava,
  runScenarios,
} from './java.ts';
import * as cs from './csharp.ts';
import { contractOf, loadJavaScript, runJavaScript } from './javascript.ts';
import { typeCheck } from './type-check.ts';

/**
 * The polymorphism lesson shows the ways to pay in the engine of the animation and in every
 * language. These tests give all of them the same requests and compare what each answered, word for
 * word, the money of every object, and the classes whose `pay` ran, because the picture marks the
 * one that ran and the receipt of the developer view shows what it returned.
 */
interface Observation {
  /** Whether the money covered the bill, or whether the object was added. */
  readonly accepted: boolean;
  /** The classes whose `pay` ran, in the order in which they started. */
  readonly ran: readonly string[];
  /** What the checkout returned, or `null` when no `pay` ran. */
  readonly returned: string | null;
  /** The money of each object afterwards, or `null` for one that does not exist. */
  readonly money: Readonly<Record<PaymentObject, number | null>>;
}

type Payment = PaymentMethod & { readonly money: number };

interface PaymentConstructor {
  new (money: number): Payment;
  readonly name: string;
  readonly prototype: object;
}

/** The ways to pay and the checkout, which the JavaScript module has with the same names. */
interface PaymentModule {
  readonly Card: typeof Card;
  readonly Cash: typeof Cash;
  readonly Wallet: typeof Wallet;
  readonly BankTransfer: typeof BankTransfer;
  readonly InstantTransfer: typeof InstantTransfer;
  readonly checkout: typeof checkout;
}

const examples = resolve(import.meta.dirname, '../../../content/code-examples/polymorphism');
const { bill } = PAYMENT_RULES;
const TYPESCRIPT: PaymentModule = { Card, Cash, Wallet, BankTransfer, InstantTransfer, checkout };
const CONSTRUCTORS = constructorsOf(TYPESCRIPT);
const loadJavaScriptPayments = () => loadJavaScript<PaymentModule>('polymorphism', 'payments.js');

const scenarios: PaymentCommand[][] = [
  // Every way to pay pays until its money runs short and then says no in its own words. The
  // instant transfer cannot pay before it is added, and is added only once.
  [
    request('instant', 'pay'),
    ...times(3, request('card', 'pay')),
    ...times(2, request('cash', 'pay')),
    ...times(2, request('wallet', 'pay')),
    ...times(4, request('transfer', 'pay')),
    request('instant', 'add'),
    request('instant', 'add'),
    ...times(4, request('instant', 'pay')),
    request('card', 'add'),
  ],
  // The example run of the lesson: the four ways to pay, cash once too often, and both transfers.
  [
    request('card', 'pay'),
    request('cash', 'pay'),
    request('wallet', 'pay'),
    request('transfer', 'pay'),
    request('cash', 'pay'),
    request('instant', 'add'),
    request('instant', 'pay'),
    request('transfer', 'pay'),
  ],
  ...pseudoRandomScenarios(40, 30),
];

const expected = scenarios.map(runEngine);
/** Every class writes `pay` itself, so a call never climbs to the class above. */
const structure = Object.fromEntries(
  PAYMENT_CLASSES.map((name) => [name, [PAYMENT_BASE_OF[name], true]]),
);

/**
 * The rules of the page as the Java and C# runners get them (`java/PaymentParityRunner.java`,
 * `csharp/PaymentParityRunner.cs`): the bill, every object with its class and its starting money,
 * and the objects that exist from the start.
 */
const RULES = [
  String(bill),
  PAYMENT_OBJECTS.map(
    (target) => `${target}:${PAYMENT_CLASS_OF[target]}:${STARTING_MONEY[target]}`,
  ).join(','),
  OPENING_PAYMENTS.join(','),
];

/** The Java classes of the lesson and the runners of these tests, compiled once for all of them. */
let javaClasses = '';
beforeAll(() => {
  javaClasses = compileJava(
    'polymorphism',
    ['payments', 'Player.java'],
    ['PaymentParityRunner.java', 'MediaParityRunner.java'],
  );
}, JAVA_TIMEOUT);
afterAll(() => {
  removeJava(javaClasses);
});

/** Asks the Java runner of the payments, with the rules of the page. */
const askJava = (scenarios: readonly (readonly string[])[]) =>
  runScenarios(javaClasses, 'PaymentParityRunner', scenarios, RULES);

/**
 * The C# classes of the lesson with the runners of these tests, which watch `Pay` and `Play`, the
 * names of C#, and compile the classes of the program `Player.cs` without its statements.
 */
const csharp = getLanguageAdapter('csharp');
let csharpPayments = '';
let csharpMedia = '';
beforeAll(() => {
  csharpPayments = cs.compileRunner('polymorphism', [], 'PaymentParityRunner', {
    methods: [csharp.member('pay')],
  });
}, cs.CSHARP_TIMEOUT);
beforeAll(() => {
  csharpMedia = cs.compileRunner('polymorphism', ['Player.cs'], 'MediaParityRunner', {
    methods: [csharp.member('play')],
  });
}, cs.CSHARP_TIMEOUT);
afterAll(() => {
  for (const runner of [csharpPayments, csharpMedia]) if (runner) cs.removeCSharp(dirname(runner));
});

/** Asks the C# runner of the payments, with the rules of the page. */
const askCSharp = (scenarios: readonly (readonly string[])[]) =>
  cs.runScenarios(csharpPayments, scenarios, RULES);

describe('the classes of the polymorphism lesson behave like the simulation', () => {
  it('in Python, with the same answers, money and methods', () => {
    const result = spawnSync(
      'python3',
      [resolve(import.meta.dirname, 'payment_parity_runner.py'), resolve(examples, 'python')],
      {
        input: JSON.stringify({
          bill,
          money: STARTING_MONEY,
          opening: OPENING_PAYMENTS,
          classOf: PAYMENT_CLASS_OF,
          classes: PAYMENT_CLASSES,
          scenarios: scenarios.map((scenario) =>
            scenario.map(({ target, type }) => [target, type]),
          ),
        }),
        encoding: 'utf8',
        env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      },
    );
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ structure, observations: expected });
  });

  /**
   * The runners write whether the request was accepted, the classes whose `pay` ran, what the
   * checkout returned and the money of every object, between tabs.
   */
  const input = scenarios.map((scenario) =>
    scenario.map(({ target, type }) => `${target}\t${type}`),
  );
  const lines = expected.map((observations) =>
    observations.map(({ accepted, ran, returned, money }) =>
      [
        accepted,
        ran.join(','),
        returned ?? 'null',
        PAYMENT_OBJECTS.map((target) => money[target] ?? 'null').join(','),
      ].join('\t'),
    ),
  );

  it(
    'in Java, with the same answers, money and methods',
    () => {
      expect(askJava(input)).toEqual(lines);
    },
    JAVA_TIMEOUT,
  );

  /**
   * In C# the checkout reaches `Pay` of the class of the object because the interface declares it,
   * and the transfer replaces it only because `BankTransfer` makes it `virtual`.
   */
  it(
    'in C#, with the same answers, money and methods',
    () => {
      expect(askCSharp(input)).toEqual(lines);
    },
    cs.CSHARP_TIMEOUT,
  );

  /**
   * Java keeps the interfaces in the compiled classes, so the runner asks each class what it
   * extends, whether it writes `pay`, and which interface it names after `implements`.
   */
  it(
    'in Java, whose classes implement PaymentMethod or extend the class above',
    () => {
      const [answers] = askJava([PAYMENT_CLASSES.map((name) => `structure\t${name}`)]);
      expect(answers).toEqual(
        PAYMENT_CLASSES.map((name) => {
          const base = PAYMENT_BASE_OF[name];
          return [base ?? 'null', true, base ? '' : 'PaymentMethod'].join('\t');
        }),
      );
    },
    JAVA_TIMEOUT,
  );

  /**
   * C# keeps the interfaces in the compiled classes too, and names them with a capital I, as
   * `IPaymentMethod`.
   */
  it(
    'in C#, whose classes implement IPaymentMethod or extend the class above',
    () => {
      const [answers] = askCSharp([PAYMENT_CLASSES.map((name) => `structure\t${name}`)]);
      expect(answers).toEqual(
        PAYMENT_CLASSES.map((name) => {
          const base = PAYMENT_BASE_OF[name];
          return [base ?? 'null', true, base ? '' : csharp.interfaceName('PaymentMethod')].join(
            '\t',
          );
        }),
      );
    },
    cs.CSHARP_TIMEOUT,
  );

  describe.each([
    ['TypeScript', (): Promise<PaymentModule> => Promise.resolve(TYPESCRIPT)],
    ['JavaScript', loadJavaScriptPayments],
  ])('in %s', (_language, load) => {
    const ran: string[] = [];
    const originals: [object, unknown][] = [];
    let payments = TYPESCRIPT;

    // Each `pay` that a class writes itself reports its class while it runs.
    beforeAll(async () => {
      payments = await load();
      for (const constructor of Object.values(constructorsOf(payments))) {
        const { prototype } = constructor;
        if (!Object.hasOwn(prototype, 'pay')) continue;
        const method = Reflect.get(prototype, 'pay') as (amount: number) => string;
        originals.push([prototype, method]);
        Reflect.set(prototype, 'pay', function (this: unknown, amount: number) {
          ran.push(constructor.name);
          return method.call(this, amount);
        });
      }
    });
    afterAll(() => {
      for (const [prototype, method] of originals) Reflect.set(prototype, 'pay', method);
    });

    it('with the same answers, money and methods', () => {
      expect(scenarios.map((scenario) => runClasses(payments, scenario, ran))).toEqual(expected);
    });

    it('with the classes that the simulation names, each with a pay of its own', () => {
      const base = (constructor: object) =>
        (Object.getPrototypeOf(constructor) as { readonly name: string }).name || null;
      expect(
        Object.fromEntries(
          Object.entries(constructorsOf(payments)).map(([name, constructor]) => [
            name,
            [base(constructor), Object.hasOwn(constructor.prototype, 'pay')],
          ]),
        ),
      ).toEqual(structure);
    });
  });

  /**
   * TypeScript erases interfaces, so the code is read: a class that extends no other implements the
   * interface of the checkout, and the instant transfer extends the bank transfer.
   */
  it('in TypeScript, whose classes implement PaymentMethod or extend the class above', () => {
    const file = resolve(examples, 'typescript', 'payments.ts');
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.ES2023,
      true,
    );
    expect(heritageOf(source)).toEqual(
      Object.fromEntries(
        PAYMENT_CLASSES.map((name) => {
          const base = PAYMENT_BASE_OF[name];
          return [name, [base ? ['extends', [base]] : ['implements', ['PaymentMethod']]]];
        }),
      ),
    );
  });

  /**
   * JavaScript has no interfaces: a comment writes the contract of the checkout, and the classes
   * that extend no other simply keep it. The comment names the members of the interface of its
   * TypeScript twin, also in the short program that asks for the type, so the two cannot drift apart.
   */
  it('in JavaScript, whose contracts in words name the members of PaymentMethod', () => {
    const file = resolve(examples, 'javascript', 'payments.js');
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.ES2023,
      true,
    );
    expect(heritageOf(source)).toEqual(
      Object.fromEntries(
        PAYMENT_CLASSES.map((name) => {
          const base = PAYMENT_BASE_OF[name];
          return [name, base ? [['extends', [base]]] : []];
        }),
      ),
    );

    const pay = { typescript: ['pay(amount)'], javascript: ['pay(amount)'] };
    expect(contractOf('polymorphism', 'PaymentMethod')).toEqual({
      'ask-type-right': pay,
      payments: pay,
    });
  });

  it('with scenarios that reach every answer and every request that the page never offers', () => {
    const steps = scenarios.flatMap((scenario) => replay(scenario).steps.slice(1));
    const events = new Set(
      steps.flatMap(({ outcome }) => {
        if (!outcome) return [];
        if ('answer' in outcome) return [`${outcome.target} ${outcome.answer}`];
        return outcome.status === 'refused' ? [`${outcome.target} ${outcome.reason}`] : [];
      }),
    );
    expect([...events].sort()).toEqual([
      'card added-already',
      'card approved',
      'card declined',
      'cash added-already',
      'cash change',
      'cash short',
      'instant added-already',
      'instant arrived',
      'instant not-added',
      'instant refused',
      'transfer added-already',
      'transfer pending',
      'transfer refused',
      'wallet added-already',
      'wallet low',
      'wallet paid',
    ]);
  });
});

/**
 * The starting money never meets the bill exactly, and cash never holds less than the next note.
 * These tests give the engine and the program of every language other amounts around the bill, for
 * every way to pay. The engine answers from a state that holds the amount, with the same rules as on
 * the page.
 */
describe('every way to pay treats the edge of its money like the simulation', () => {
  const engine = new PaymentEngine();
  const cases = PAYMENT_OBJECTS.flatMap((target) =>
    [bill - 1, bill, bill + 1, bill + 2, bill + 7].map((money) => [target, money] as const),
  );
  const answers = cases.map(([target, money]) => {
    const state = { ...engine.initialState, [target]: { money } };
    const { outcome } = engine.execute(state, request(target, 'pay'));
    if (!('returned' in outcome)) throw new Error(`${target} reached no pay`);
    return [outcome.returned, outcome.to];
  });

  it('reaches the bill exactly, one less, and cash with less than the next note', () => {
    expect(answers).toContainEqual([payReturned('pending', null), 0]);
    expect(answers).toContainEqual([payReturned('refused', null), bill - 1]);
    expect(answers).toContainEqual([payReturned('change', handedFor(bill, bill + 1)), 1]);
  });

  it('in Python', () => {
    const named = cases.map(([target, money]) => [PAYMENT_CLASS_OF[target], money]);
    const source = [
      'import json',
      'import payments',
      'results = []',
      `for name, money in ${JSON.stringify(named)}:`,
      '    payment = getattr(payments, name)(money)',
      `    results.append([payment.pay(${String(bill)}), payment.money])`,
      'print(json.dumps(results))',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual(answers);
  });

  it(
    'in Java',
    () => {
      const [lines] = askJava([
        cases.map(([target, money]) => `edge\t${PAYMENT_CLASS_OF[target]}\t${money}`),
      ]);
      expect(lines).toEqual(answers.map(([returned, money]) => `${returned}\t${money}`));
    },
    JAVA_TIMEOUT,
  );

  /** C# divides whole numbers without the rest, so the cash counts its notes with a `double`. */
  it(
    'in C#',
    () => {
      const [lines] = askCSharp([
        cases.map(([target, money]) => `edge\t${PAYMENT_CLASS_OF[target]}\t${money}`),
      ]);
      expect(lines).toEqual(answers.map(([returned, money]) => `${returned}\t${money}`));
    },
    cs.CSHARP_TIMEOUT,
  );

  it.each([
    ['TypeScript', (): Promise<PaymentModule> => Promise.resolve(TYPESCRIPT)],
    ['JavaScript', loadJavaScriptPayments],
  ])('in %s', async (_language, load) => {
    const constructors = constructorsOf(await load());
    expect(
      cases.map(([target, money]) => {
        const payment = new constructors[PAYMENT_CLASS_OF[target]](money);
        return [payment.pay(bill), payment.money];
      }),
    ).toEqual(answers);
  });
});

/**
 * The code panel writes a line for each step of the page. These tests run the lines of the example
 * run in every language, with the classes of the lesson, and compare what each checkout returned
 * with the receipts of the simulation.
 */
describe('the program that the code panel shows', () => {
  const commands = scenarios[1] ?? [];
  const steps = replay(commands).steps;
  const statements = steps.flatMap((step) => paymentCode(step).statements);
  const receipts = steps.flatMap(({ outcome }) =>
    outcome && 'returned' in outcome ? [outcome.returned] : [],
  );

  it('runs in Python and returns the receipts of the simulation', () => {
    const python = getLanguageAdapter('python');
    const source = [
      'from payments import BankTransfer, Card, Cash, InstantTransfer, Wallet, checkout',
      ...statements.map((statement) =>
        statement.kind === 'function'
          ? `print(${python.write(statement)})`
          : python.write(statement),
      ),
    ].join('\n');
    const result = spawnSync('python3', ['-c', source], {
      cwd: resolve(examples, 'python'),
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(receipts);
  });

  it('runs in JavaScript and returns the receipts of the simulation', () => {
    const javascript = getLanguageAdapter('javascript');
    const source = [
      'import { BankTransfer, Card, Cash, checkout, InstantTransfer, Wallet } from "./payments.js";',
      ...statements.map((statement) => {
        const line = javascript.write(statement);
        return statement.kind === 'function' ? `console.log(${line.replace(/;$/, '')});` : line;
      }),
    ].join('\n');
    const result = runJavaScript('polymorphism', source);
    expect(result.stderr).toBe('');
    expect(result.stdout.trimEnd().split('\n')).toEqual(receipts);
  });

  it('passes the TypeScript compiler and returns the receipts of the simulation', () => {
    const typescript = getLanguageAdapter('typescript');
    const lines = statements.map((statement) => typescript.write(statement));
    const imports =
      'import { BankTransfer, Card, Cash, checkout, InstantTransfer, Wallet } from "./payments.ts";';
    expect(typeCheck([imports, ...lines].join('\n'), resolve(examples, 'typescript'))).toEqual([]);

    const logged = statements.map((statement, index) => {
      const line = lines[index] ?? '';
      return statement.kind === 'function' ? `console.log(${line.replace(/;$/, '')});` : line;
    });
    const { outputText } = ts.transpileModule(logged.join('\n'), {
      compilerOptions: { target: ts.ScriptTarget.ES2023 },
    });
    const printed: unknown[] = [];
    runInNewContext(outputText, {
      ...CONSTRUCTORS,
      checkout,
      console: { log: (value: unknown) => printed.push(value) },
    });
    expect(printed).toEqual(receipts);
  });

  /** The program imports the checkout as the program of the lesson does, as a static method. */
  it(
    'passes the Java compiler and returns the receipts of the simulation',
    () => {
      const java = getLanguageAdapter('java');
      const imports = [
        'static payments.Checkout.checkout',
        ...PAYMENT_CLASSES.map((name) => `payments.${name}`),
      ];
      const lines = statements.map((statement) => java.write(statement));
      expect(compileProgram(javaClasses, javaProgram(imports, lines)).errors).toEqual([]);

      const printed = statements.map((statement, index) => {
        const line = lines[index] ?? '';
        return statement.kind === 'function' ? `IO.println(${line.replace(/;$/, '')});` : line;
      });
      const result = compileProgram(javaClasses, javaProgram(imports, printed)).run();
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd().split('\n')).toEqual(receipts);
    },
    JAVA_TIMEOUT,
  );

  /** The program reaches the checkout with `using static`, as the program of the lesson does. */
  it(
    'passes the C# compiler and returns the receipts of the simulation',
    () => {
      const usings = ['static Payments.Cashier', 'Payments'];
      const lines = statements.map((statement) => csharp.write(statement));
      const checked = cs.compileProgram('polymorphism', cs.csharpProgram(usings, lines));
      cs.removeCSharp(checked.folder);
      expect([...checked.errors, ...checked.warnings]).toEqual([]);

      const printed = statements.map((statement, index) => {
        const line = lines[index] ?? '';
        return statement.kind === 'function'
          ? `Console.WriteLine(${line.replace(/;$/, '')});`
          : line;
      });
      const program = cs.compileProgram('polymorphism', cs.csharpProgram(usings, printed));
      const result = program.run();
      cs.removeCSharp(program.folder);
      expect(result.stderr).toBe('');
      expect(result.stdout.trimEnd().split('\n')).toEqual(receipts);
    },
    cs.CSHARP_TIMEOUT,
  );
});

/**
 * The media player of the transfer step runs as a simulation in the lab, and in the lesson as one
 * program per language. These tests run the classes of every program and compare which `play` ran
 * and what it returned, and which classes write `play` themselves. The programs print when they
 * run, so the tests keep their classes and drop what they print.
 */
describe('the media classes of the transfer behave like the player lab', () => {
  const kinds = Object.keys(MEDIA_CLASSES) as MediaKind[];
  const names = kinds.map((kind) => MEDIA_CLASSES[kind]);
  const mediaStructure = Object.fromEntries(
    kinds.map((kind) => [
      MEDIA_CLASSES[kind],
      [kind === 'media' ? null : MEDIA_CLASSES.media, PLAY_WAY[kind] !== null],
    ]),
  );
  const calls = MEDIA_ITEMS.map((item) => {
    const call = playCall(item);
    return { ran: [MEDIA_CLASSES[call.ran]], returned: PLAY_RETURNS[call.way] };
  });
  const itemClasses = MEDIA_ITEMS.map((item) => MEDIA_CLASSES[item]);
  /** The requests of the Java and C# runners, and their answers: one line for each request. */
  const requests = [
    ...names.map((name) => `structure\t${name}`),
    ...itemClasses.map((name) => `play\t${name}`),
  ];
  const answers = [
    ...names.map((name) => (mediaStructure[name] ?? []).map(String).join('\t')),
    ...calls.map(({ ran, returned }) => `${ran.join(',')}\t${returned}`),
  ];

  it('in Python', () => {
    const source = [
      'import contextlib, io, json, sys',
      'program = {"__name__": "player"}',
      'with contextlib.redirect_stdout(io.StringIO()):',
      '    exec(compile(open(sys.argv[1]).read(), sys.argv[1], "exec"), program)',
      `classes = [program[name] for name in ${JSON.stringify(names)}]`,
      'structure = {c.__name__: [None if c.__base__ is object else c.__base__.__name__, "play" in vars(c)] for c in classes}',
      'ran = []',
      'def watch(cls):',
      '    method = vars(cls)["play"]',
      '    def watched(self):',
      '        ran.append(cls.__name__)',
      '        return method(self)',
      '    cls.play = watched',
      'for cls in classes:',
      '    if "play" in vars(cls):',
      '        watch(cls)',
      'calls = []',
      `for name in ${JSON.stringify(itemClasses)}:`,
      '    ran.clear()',
      '    returned = program[name]().play()',
      '    calls.append({"ran": list(ran), "returned": returned})',
      'print(json.dumps({"structure": structure, "calls": calls}))',
    ].join('\n');
    const result = spawnSync('python3', ['-c', source, resolve(examples, 'python', 'player.py')], {
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
    });
    expect(result.error, 'python3 is required to verify the Python examples').toBeUndefined();
    expect(result.stderr).toBe('');
    expect(JSON.parse(result.stdout)).toEqual({ structure: mediaStructure, calls });
  });

  it(
    'in Java',
    () => {
      expect(runScenarios(javaClasses, 'MediaParityRunner', [requests])).toEqual([answers]);
    },
    JAVA_TIMEOUT,
  );

  it(
    'in C#',
    () => {
      expect(cs.runScenarios(csharpMedia, [requests])).toEqual([answers]);
    },
    cs.CSHARP_TIMEOUT,
  );

  const programs = {
    TypeScript: () =>
      ts.transpileModule(readFileSync(resolve(examples, 'typescript', 'player.ts'), 'utf8'), {
        compilerOptions: { target: ts.ScriptTarget.ES2023 },
      }).outputText,
    JavaScript: () => readFileSync(resolve(examples, 'javascript', 'player.js'), 'utf8'),
  };

  it.each(Object.entries(programs))('in %s', (_language, program) => {
    const classes = runInNewContext(`${program()}\n({ ${names.join(', ')} })`, {
      console: { log: () => undefined },
    }) as Record<string, MediaClass>;
    const classOf = (name: string): MediaClass => {
      const found = classes[name];
      if (!found) throw new Error(`The program of the player has no class ${name}`);
      return found;
    };
    const own = (media: MediaClass) => Object.hasOwn(media.prototype, 'play');
    const base = (media: MediaClass) => (Object.getPrototypeOf(media) as MediaClass).name || null;
    expect(
      Object.fromEntries(names.map((name) => [name, [base(classOf(name)), own(classOf(name))]])),
    ).toEqual(mediaStructure);

    const ran: string[] = [];
    for (const media of names.map(classOf).filter(own)) {
      const method = Reflect.get(media.prototype, 'play') as (this: unknown) => string;
      Reflect.set(media.prototype, 'play', function (this: unknown) {
        ran.push(media.name);
        return method.call(this);
      });
    }
    expect(
      itemClasses.map((name) => {
        ran.length = 0;
        const returned = new (classOf(name))().play();
        return { ran: [...ran], returned };
      }),
    ).toEqual(calls);
  });
});

interface MediaClass {
  new (): { play(): string };
  readonly name: string;
  readonly prototype: object;
}

function replay(commands: readonly PaymentCommand[]) {
  return Timeline.replay(new PaymentEngine(), commands);
}

function moneyOf(state: PaymentsState): Observation['money'] {
  return Object.fromEntries(
    PAYMENT_OBJECTS.map((target) => [target, state[target]?.money ?? null]),
  ) as Observation['money'];
}

function runEngine(scenario: readonly PaymentCommand[]): Observation[] {
  return replay(scenario)
    .steps.slice(1)
    .map(({ state, outcome }) => {
      if (!outcome) throw new Error('A recorded request lost its outcome');
      // Only a payment with an object that exists reaches a `pay`.
      const call = 'owner' in outcome ? outcome : null;
      return {
        accepted: outcome.status === 'accepted',
        ran: call ? [call.owner] : [],
        returned: call?.returned ?? null,
        money: moneyOf(state),
      };
    });
}

function constructorsOf(
  payments: PaymentModule,
): Readonly<Record<PaymentClass, PaymentConstructor>> {
  return {
    Card: payments.Card,
    Cash: payments.Cash,
    Wallet: payments.Wallet,
    BankTransfer: payments.BankTransfer,
    InstantTransfer: payments.InstantTransfer,
  };
}

/** What each class of a program extends or implements, by the name of the class. */
function heritageOf(source: ts.SourceFile) {
  return Object.fromEntries(
    source.statements
      .filter(ts.isClassDeclaration)
      .map(
        (declaration) =>
          [
            declaration.name?.text ?? '',
            (declaration.heritageClauses ?? []).map((clause) => [
              clause.token === ts.SyntaxKind.ExtendsKeyword ? 'extends' : 'implements',
              clause.types.map((type) => type.expression.getText(source)),
            ]),
          ] as const,
      ),
  );
}

/** Runs a scenario through the ways to pay and the checkout of TypeScript or of JavaScript. */
function runClasses(
  payments: PaymentModule,
  scenario: readonly PaymentCommand[],
  ran: string[],
): Observation[] {
  const constructors = constructorsOf(payments);
  const objects = Object.fromEntries(PAYMENT_OBJECTS.map((target) => [target, null])) as Record<
    PaymentObject,
    Payment | null
  >;
  const create = (target: PaymentObject) =>
    new constructors[PAYMENT_CLASS_OF[target]](STARTING_MONEY[target]);
  for (const target of OPENING_PAYMENTS) objects[target] = create(target);
  return scenario.map(({ target, type }) => {
    ran.length = 0;
    const payment = objects[target];
    let accepted = false;
    let returned: string | null = null;
    if (type === 'add') {
      if (!payment) {
        objects[target] = create(target);
        accepted = true;
      }
    } else if (payment) {
      const before = payment.money;
      returned = payments.checkout(payment, bill);
      accepted = payment.money !== before;
    }
    const money = Object.fromEntries(
      PAYMENT_OBJECTS.map((name) => [name, objects[name]?.money ?? null]),
    ) as Observation['money'];
    return { accepted, ran: [...ran], returned, money };
  });
}

function request(target: PaymentObject, type: PaymentCommand['type']): PaymentCommand {
  return { target, type };
}

function times(count: number, command: PaymentCommand): PaymentCommand[] {
  return Array.from({ length: count }, () => command);
}

/** Paying is three times as likely as adding, because the page offers adding only once. */
function pseudoRandomScenarios(count: number, length: number): PaymentCommand[][] {
  let seed = 29;
  const random = (limit: number): number => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * limit);
  };
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item =>
    items[random(items.length)] ?? items[0];
  const types = ['pay', 'pay', 'pay', 'add'] as const;
  return Array.from({ length: count }, () =>
    Array.from({ length }, () => request(pick(PAYMENT_OBJECTS), pick(types))),
  );
}
