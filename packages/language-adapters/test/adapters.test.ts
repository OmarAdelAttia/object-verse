import {
  CarFactoryEngine,
  Timeline,
  carCode,
  phoneStatement,
  type FactoryCommand,
  type ReferenceLabCommand,
} from '@objectverse/simulation-engine';
import { describe, expect, it } from 'vitest';
import {
  PROGRAMMING_LANGUAGES,
  extractRegion,
  getLanguageAdapter,
  isProgrammingLanguageId,
  parseAnnotatedSource,
  spellCode,
  spellCodeInText,
  withoutStatementEnd,
  type LanguageAdapter,
  type ProgrammingLanguageId,
} from '../src/index.ts';

const session: FactoryCommand[] = [
  { type: 'manufacture' },
  { type: 'manufacture', color: 'blue' },
  { type: 'start', carId: 'car-1' },
  { type: 'accelerate', carId: 'car-1' },
  { type: 'repaint', carId: 'car-2', color: 'green' },
  { type: 'brake', carId: 'car-1' },
  { type: 'switch-off', carId: 'car-1' },
  { type: 'remove', carId: 'car-1' },
];

const statements = (language: ProgrammingLanguageId): string[] =>
  Timeline.replay(new CarFactoryEngine(), session)
    .steps.flatMap((step) => carCode(step).statements)
    .map(getLanguageAdapter(language).write);

describe('statements', () => {
  it('reads like Python', () => {
    expect(statements('python')).toEqual([
      'car_a = Car("red")',
      'car_b = Car("blue")',
      'car_a.start()',
      'car_a.accelerate()',
      'car_b.repaint("green")',
      'car_a.brake()',
      'car_a.switch_off()',
      'del car_a',
    ]);
  });

  it('reads like TypeScript', () => {
    expect(statements('typescript')).toEqual([
      'const carA = new Car("red");',
      'const carB = new Car("blue");',
      'carA.start();',
      'carA.accelerate();',
      'carB.repaint("green");',
      'carA.brake();',
      'carA.switchOff();',
      '// carA is not used from here on',
    ]);
  });

  it('reads like JavaScript, which writes the statements of TypeScript without types', () => {
    expect(statements('javascript')).toEqual(statements('typescript'));
  });

  it('reads like Java, which names the type of each new name', () => {
    expect(statements('java')).toEqual([
      'Car carA = new Car("red");',
      'Car carB = new Car("blue");',
      'carA.start();',
      'carA.accelerate();',
      'carB.repaint("green");',
      'carA.brake();',
      'carA.switchOff();',
      '// carA is not used from here on',
    ]);
  });

  it('reads like C#, which writes `var` for a new object and its methods with a capital letter', () => {
    expect(statements('csharp')).toEqual([
      'var carA = new Car("red");',
      'var carB = new Car("blue");',
      'carA.Start();',
      'carA.Accelerate();',
      'carB.Repaint("green");',
      'carA.Brake();',
      'carA.SwitchOff();',
      '// carA is not used from here on',
    ]);
  });

  it('expresses calls and second names for the phone example', () => {
    const write = (language: ProgrammingLanguageId, command: ReferenceLabCommand) => {
      const statement = phoneStatement(command);
      return statement && getLanguageAdapter(language).write(statement);
    };
    const bind = { type: 'bind', name: 'work-phone', sameAs: 'phone-a' } as const;
    const call = { type: 'call', name: 'work-phone' } as const;
    expect(write('python', bind)).toBe('work_phone = phone_a');
    expect(write('python', call)).toBe('work_phone.ring()');
    expect(write('typescript', bind)).toBe('const workPhone = phoneA;');
    expect(write('typescript', call)).toBe('workPhone.ring();');
    expect(write('javascript', bind)).toBe('const workPhone = phoneA;');
    expect(write('java', bind)).toBe('Phone workPhone = phoneA;');
    expect(write('java', call)).toBe('workPhone.ring();');
    // The second name shows no new object, so C# names its type instead of writing `var`.
    expect(write('csharp', bind)).toBe('Phone workPhone = phoneA;');
    expect(write('csharp', call)).toBe('workPhone.Ring();');
    expect(write('python', { type: 'hang-up' })).toBeNull();
  });
});

describe('assignments', () => {
  const box = { kind: 'assign', name: 'box', field: 'balance', value: 1000 } as const;
  const account = { ...box, name: 'account', isReadOnly: true } as const;

  it('write a field from outside, as each language does', () => {
    expect(getLanguageAdapter('python').write(box)).toBe('box.balance = 1000');
    expect(getLanguageAdapter('typescript').write(box)).toBe('box.balance = 1000;');
    expect(getLanguageAdapter('javascript').write(box)).toBe('box.balance = 1000;');
    expect(getLanguageAdapter('java').write(box)).toBe('box.balance = 1000;');
    expect(getLanguageAdapter('csharp').write(box)).toBe('box.Balance = 1000;');
  });

  it('say how each language refuses a field without a setter', () => {
    expect(getLanguageAdapter('python').write(account)).toBe(
      'account.balance = 1000  # raises AttributeError',
    );
    expect(getLanguageAdapter('typescript').write(account)).toBe(
      'account.balance = 1000; // error TS2540: read-only property',
    );
    // A module is always in strict mode, where the assignment throws instead of doing nothing.
    expect(getLanguageAdapter('javascript').write(account)).toBe(
      'account.balance = 1000; // throws TypeError',
    );
    // Java has no properties: the field behind the getter is private, which the compiler refuses.
    expect(getLanguageAdapter('java').write(account)).toBe(
      'account.balance = 1000; // error: balance has private access',
    );
    // C# has properties: one whose set accessor is private can be read from outside, not written.
    expect(getLanguageAdapter('csharp').write(account)).toBe(
      'account.Balance = 1000; // error CS0272: the set accessor is inaccessible',
    );
  });
});

describe('calls of a function of the program', () => {
  it('hand over objects by name, then values', () => {
    const pay = { kind: 'function', name: 'checkout', objects: ['card'], values: [18] } as const;
    expect(getLanguageAdapter('python').write(pay)).toBe('checkout(card, 18)');
    expect(getLanguageAdapter('typescript').write(pay)).toBe('checkout(card, 18);');
    expect(getLanguageAdapter('javascript').write(pay)).toBe('checkout(card, 18);');
    expect(getLanguageAdapter('java').write(pay)).toBe('checkout(card, 18);');
    expect(getLanguageAdapter('csharp').write(pay)).toBe('Checkout(card, 18);');
  });

  it('follow the naming of each language and may have no values', () => {
    const show = {
      kind: 'function',
      name: 'show-all',
      objects: ['work-phone'],
      values: [],
    } as const;
    expect(getLanguageAdapter('python').write(show)).toBe('show_all(work_phone)');
    expect(getLanguageAdapter('typescript').write(show)).toBe('showAll(workPhone);');
    expect(getLanguageAdapter('java').write(show)).toBe('showAll(workPhone);');
    expect(getLanguageAdapter('csharp').write(show)).toBe('ShowAll(workPhone);');
    const nothing = { kind: 'function', name: 'start', objects: [], values: [] } as const;
    expect(getLanguageAdapter('python').write(nothing)).toBe('start()');
    expect(getLanguageAdapter('java').write(nothing)).toBe('start();');
    expect(getLanguageAdapter('csharp').write(nothing)).toBe('Start();');
  });
});

describe('names that point to nothing, and objects handed over', () => {
  type Written = Parameters<ReturnType<typeof getLanguageAdapter>['write']>[0];
  const both = (statement: Written) => [
    getLanguageAdapter('python').write(statement),
    getLanguageAdapter('typescript').write(statement),
  ];
  const java = (statement: Written) => getLanguageAdapter('java').write(statement);
  const csharp = (statement: Written) => getLanguageAdapter('csharp').write(statement);

  it('declare a name that points to nothing yet, which TypeScript must not make constant', () => {
    expect(both({ kind: 'empty', name: 'house', type: 'House' })).toEqual([
      'house = None',
      'let house: House | null = null;',
    ]);
    expect(
      getLanguageAdapter('javascript').write({ kind: 'empty', name: 'house', type: 'House' }),
    ).toBe('let house = null;');
    expect(java({ kind: 'empty', name: 'house', type: 'House' })).toBe('House house = null;');
    // With nullable reference types, which a new project of .NET switches on, `?` allows null.
    expect(csharp({ kind: 'empty', name: 'house', type: 'House' })).toBe('House? house = null;');
  });

  it('are written in JavaScript as in TypeScript, apart from the types', () => {
    const statements = [
      { kind: 'release', name: 'work-phone' },
      {
        kind: 'create',
        name: 'team',
        type: 'Team',
        values: [],
        objects: ['mia'],
        isAssignment: true,
      },
      { kind: 'alias', name: 'backup', sameAs: 'work-phone', type: 'Phone' },
      { kind: 'call', name: 'shelf', method: 'put', values: [2], objects: ['atlas'] },
    ] as const;
    for (const statement of statements) {
      expect(getLanguageAdapter('javascript').write(statement)).toBe(
        getLanguageAdapter('typescript').write(statement),
      );
    }
  });

  it('let a name point to nothing again, so that the object loses this reference', () => {
    expect(both({ kind: 'release', name: 'work-phone' })).toEqual([
      'work_phone = None',
      'workPhone = null;',
    ]);
    expect(java({ kind: 'release', name: 'work-phone' })).toBe('workPhone = null;');
    expect(csharp({ kind: 'release', name: 'work-phone' })).toBe('workPhone = null;');
  });

  it('point a name that exists to a new object, with objects handed over as one list', () => {
    expect(
      both({
        kind: 'create',
        name: 'team',
        type: 'Team',
        values: [],
        objects: ['mia', 'work-phone'],
        isAssignment: true,
      }),
    ).toEqual(['team = Team([mia, work_phone])', 'team = new Team([mia, workPhone]);']);
    expect(
      java({
        kind: 'create',
        name: 'team',
        type: 'Team',
        values: [],
        objects: ['mia', 'work-phone'],
        isAssignment: true,
      }),
    ).toBe('team = new Team(List.of(mia, workPhone));');
    expect(
      both({ kind: 'create', name: 'house', type: 'House', values: [], isAssignment: true }),
    ).toEqual(['house = House()', 'house = new House();']);
    expect(java({ kind: 'create', name: 'house', type: 'House', values: [] })).toBe(
      'House house = new House();',
    );
    // A collection expression of C# 12 makes the list that the constructor takes.
    expect(
      csharp({
        kind: 'create',
        name: 'team',
        type: 'Team',
        values: [],
        objects: ['mia', 'work-phone'],
        isAssignment: true,
      }),
    ).toBe('team = new Team([mia, workPhone]);');
    expect(csharp({ kind: 'create', name: 'house', type: 'House', values: [] })).toBe(
      'var house = new House();',
    );
  });

  it('point a name that exists to the object of another name, without a second declaration', () => {
    expect(
      both({ kind: 'alias', name: 'backup', sameAs: 'work-phone', isAssignment: true }),
    ).toEqual(['backup = work_phone', 'backup = workPhone;']);
    expect(java({ kind: 'alias', name: 'backup', sameAs: 'work-phone', isAssignment: true })).toBe(
      'backup = workPhone;',
    );
    const second = { kind: 'alias', name: 'backup', sameAs: 'work-phone', type: 'Phone' } as const;
    expect(both(second)).toEqual(['backup = work_phone', 'const backup = workPhone;']);
    expect(java(second)).toBe('Phone backup = workPhone;');
    expect(
      csharp({ kind: 'alias', name: 'backup', sameAs: 'work-phone', isAssignment: true }),
    ).toBe('backup = workPhone;');
    expect(csharp(second)).toBe('Phone backup = workPhone;');
  });

  it('hand objects to a method by name, before the values', () => {
    expect(
      both({ kind: 'call', name: 'team', method: 'remove', values: [], objects: ['sam'] }),
    ).toEqual(['team.remove(sam)', 'team.remove(sam);']);
    expect(
      both({ kind: 'call', name: 'shelf', method: 'put', values: [2], objects: ['atlas'] }),
    ).toEqual(['shelf.put(atlas, 2)', 'shelf.put(atlas, 2);']);
    expect(
      java({ kind: 'call', name: 'team', method: 'remove', values: [], objects: ['sam'] }),
    ).toBe('team.remove(sam);');
    expect(
      csharp({ kind: 'call', name: 'shelf', method: 'put', values: [2], objects: ['atlas'] }),
    ).toBe('shelf.Put(atlas, 2);');
  });
});

describe('calls of a method that the object does not offer', () => {
  const call = { kind: 'call', name: 'capsules', method: 'grind', values: [] } as const;

  it('are written like any other call', () => {
    expect(getLanguageAdapter('python').write(call)).toBe('capsules.grind()');
    expect(getLanguageAdapter('typescript').write(call)).toBe('capsules.grind();');
    expect(getLanguageAdapter('csharp').write(call)).toBe('capsules.Grind();');
  });

  it('say how each language refuses them', () => {
    const missing = { ...call, isMissing: true } as const;
    expect(getLanguageAdapter('python').write(missing)).toBe(
      'capsules.grind()  # raises AttributeError',
    );
    expect(getLanguageAdapter('typescript').write(missing)).toBe(
      'capsules.grind(); // error TS2339: property does not exist',
    );
    expect(getLanguageAdapter('javascript').write(missing)).toBe(
      'capsules.grind(); // throws TypeError',
    );
    expect(getLanguageAdapter('java').write(missing)).toBe(
      'capsules.grind(); // error: cannot find symbol',
    );
    expect(getLanguageAdapter('csharp').write(missing)).toBe(
      'capsules.Grind(); // error CS1061: does not contain a definition',
    );
  });
});

describe('pieces of code that the pictures show', () => {
  const pieces = (language: ProgrammingLanguageId) => {
    const { syntax, member } = getLanguageAdapter(language);
    // The pictures spell the method as the language does, and then mark it.
    const pay = `${member('pay')}(amount)`;
    return [
      syntax.nothing,
      syntax.construct('Room', '"Hall"'),
      syntax.declare('own', 'Document', 'shared'),
      syntax.typedName('library', 'Library'),
      syntax.classHeader('Vehicle', null),
      syntax.classHeader('Truck', 'Vehicle'),
      syntax.extendsClause('Truck', 'Vehicle'),
      syntax.constructorHeader('Vehicle', [{ name: 'wheels', kind: 'whole number' }]),
      syntax.constructorHeader('Vehicle', []),
      syntax.superCall('6'),
      syntax.superWord,
      syntax.overriding(pay),
      syntax.overridable(pay),
      syntax.append('playlist', 'radio'),
    ];
  };

  it('are spelled as Python spells them', () => {
    expect(pieces('python')).toEqual([
      'None',
      'Room("Hall")',
      'own = shared',
      'library: Library',
      'class Vehicle:',
      'class Truck(Vehicle):',
      'Truck(Vehicle)',
      '__init__(self, wheels)',
      '__init__(self)',
      'super().__init__(6)',
      'super',
      'pay(amount)',
      'pay(amount)',
      'playlist.append(radio)',
    ]);
  });

  it('are spelled as TypeScript spells them', () => {
    expect(pieces('typescript')).toEqual([
      'null',
      'new Room("Hall")',
      'const own = shared',
      'library: Library',
      'class Vehicle {',
      'class Truck extends Vehicle {',
      'extends Vehicle',
      'constructor(wheels)',
      'constructor()',
      'super(6)',
      'super',
      'override pay(amount)',
      'pay(amount)',
      'playlist.push(radio)',
    ]);
  });

  it('are spelled as JavaScript spells them, which has no word for overriding', () => {
    const javascript = pieces('javascript');
    const typescript = pieces('typescript');
    const overriding = typescript.indexOf('override pay(amount)');
    expect(javascript[overriding]).toBe('pay(amount)');
    expect(javascript.filter((_, index) => index !== overriding)).toEqual(
      typescript.filter((_, index) => index !== overriding),
    );
  });

  it('are spelled as Java spells them, which declares types and names a constructor after its class', () => {
    expect(pieces('java')).toEqual([
      'null',
      'new Room("Hall")',
      'Document own = shared',
      'Library library',
      'class Vehicle {',
      'class Truck extends Vehicle {',
      'Truck extends Vehicle',
      'Vehicle(int wheels)',
      'Vehicle()',
      'super(6)',
      'super',
      '@Override pay(amount)',
      'pay(amount)',
      'playlist.add(radio)',
    ]);
  });

  it('are spelled as C# spells them, which hands values to the base class after a colon', () => {
    expect(pieces('csharp')).toEqual([
      'null',
      'new Room("Hall")',
      'Document own = shared',
      'Library library',
      'class Vehicle',
      'class Truck : Vehicle',
      'Truck : Vehicle',
      'Vehicle(int wheels)',
      'Vehicle()',
      ': base(6)',
      'base',
      'override Pay(amount)',
      'virtual Pay(amount)',
      'playlist.Add(radio)',
    ]);
    // Where the new object shows the type, the conventions of .NET write `var`.
    const { syntax } = getLanguageAdapter('csharp');
    expect(syntax.declare('own', 'Document', syntax.construct('Document', 'shared.Text'))).toBe(
      'var own = new Document(shared.Text)',
    );
  });

  it('end the statements that the adapter writes, which a button shows without the end', () => {
    for (const adapter of PROGRAMMING_LANGUAGES) {
      const line = adapter.write({ kind: 'release', name: 'novel' });
      expect(line.endsWith(adapter.syntax.statementEnd)).toBe(true);
      expect(withoutStatementEnd(adapter, line)).toBe(`novel = ${adapter.syntax.nothing}`);
      expect(withoutStatementEnd(adapter, 'novel')).toBe('novel');
    }
  });
});

describe('names of members', () => {
  const names = ({ member, privateMember, interfaceName }: LanguageAdapter) => [
    member('switch-off'),
    member('pay'),
    privateMember('cargo', 'field'),
    privateMember('top-speed', 'field'),
    privateMember('pierce', 'method'),
    interfaceName('PaymentMethod'),
  ];

  it('are spelled as each language spells them', () => {
    expect(names(getLanguageAdapter('python'))).toEqual([
      'switch_off',
      'pay',
      '_cargo',
      '_top_speed',
      '_pierce',
      'PaymentMethod',
    ]);
    for (const language of ['typescript', 'javascript'] as const) {
      expect(names(getLanguageAdapter(language)), language).toEqual([
        'switchOff',
        'pay',
        '#cargo',
        '#topSpeed',
        '#pierce',
        'PaymentMethod',
      ]);
    }
    expect(names(getLanguageAdapter('java'))).toEqual([
      'switchOff',
      'pay',
      'private cargo',
      'private topSpeed',
      'private pierce',
      'PaymentMethod',
    ]);
    expect(names(getLanguageAdapter('csharp'))).toEqual([
      'SwitchOff',
      'Pay',
      'private _cargo',
      'private _topSpeed',
      'private Pierce',
      'IPaymentMethod',
    ]);
  });
});

describe('code in a text that all languages share', () => {
  const names = { members: ['pay', 'switch-off'], interfaces: ['PaymentMethod'] };
  /** A language that spells members and interfaces apart, as C# does. */
  const shouting: LanguageAdapter = {
    ...getLanguageAdapter('typescript'),
    member: (name) => name.toUpperCase(),
    interfaceName: (name) => `I${name}`,
    syntax: { ...getLanguageAdapter('typescript').syntax, superWord: 'base' },
  };

  it('spells the names of the lesson, and the word super, as the language does', () => {
    expect(spellCode('payment.pay(bill)', shouting, names)).toBe('payment.PAY(bill)');
    expect(spellCode('car.switchOff()', shouting, names)).toBe('car.SWITCH-OFF()');
    expect(spellCode('PaymentMethod payment', shouting, names)).toBe('IPaymentMethod payment');
    expect(spellCode('super.pay(5)', shouting, names)).toBe('base.PAY(5)');
  });

  it('spells them in C#, with capital letters, an I before an interface and base for super', () => {
    const csharp = getLanguageAdapter('csharp');
    expect(spellCode('payment.pay(bill)', csharp, names)).toBe('payment.Pay(bill)');
    expect(spellCode('car.switchOff()', csharp, names)).toBe('car.SwitchOff()');
    expect(spellCode('PaymentMethod payment', csharp, names)).toBe('IPaymentMethod payment');
    expect(spellCode('super.pay(5)', csharp, names)).toBe('base.Pay(5)');
    expect(spellCode('paying(payment)', csharp, names)).toBe('paying(payment)');
  });

  it('leaves other words, parts of words and strings alone', () => {
    expect(spellCode('paying(payment)', shouting, names)).toBe('paying(payment)');
    expect(spellCode('print("pay")', shouting, names)).toBe('print("pay")');
    expect(spellCode('Card', shouting, names)).toBe('Card');
  });

  it('changes nothing in the languages that spell members as TypeScript does', () => {
    for (const language of ['typescript', 'javascript', 'java'] as const) {
      const adapter = getLanguageAdapter(language);
      expect(spellCode('super.pay(bill)', adapter, names), language).toBe('super.pay(bill)');
    }
  });

  it('spells only the code between backticks', () => {
    expect(spellCodeInText('Each class writes a `pay`, and pay is a word.', shouting, names)).toBe(
      'Each class writes a `PAY`, and pay is a word.',
    );
  });
});

describe('names and literals', () => {
  it('follows each language convention', () => {
    const [python, typescript] = PROGRAMMING_LANGUAGES;
    expect([python?.identifier('engineOn'), typescript?.identifier('engineOn')]).toEqual([
      'engine_on',
      'engineOn',
    ]);
    expect([python?.identifier('switch-off'), typescript?.identifier('switch-off')]).toEqual([
      'switch_off',
      'switchOff',
    ]);
    expect([python?.literal(false), typescript?.literal(false)]).toEqual(['False', 'false']);
    expect([python?.literal(true), typescript?.literal(10)]).toEqual(['True', '10']);
    expect(python?.literal('red')).toBe('"red"');
  });

  it('recognises supported languages only', () => {
    expect(isProgrammingLanguageId('python')).toBe(true);
    expect(isProgrammingLanguageId('cobol')).toBe(false);
    expect(isProgrammingLanguageId('toString')).toBe(false);
    expect(isProgrammingLanguageId(null)).toBe(false);
  });
});

describe('annotated source', () => {
  const text = '# @region one\na = 1\n# @end\n\n# @region two\nb = 2\nc = 3\n# @end\n';

  it('removes markers and records zero-based line ranges', () => {
    expect(parseAnnotatedSource(text)).toEqual({
      lines: ['a = 1', '', 'b = 2', 'c = 3'],
      regions: [
        { name: 'one', start: 0, end: 0 },
        { name: 'two', start: 2, end: 3 },
      ],
    });
  });

  it('extracts one region', () => {
    expect(extractRegion(parseAnnotatedSource(text), 'two').lines).toEqual(['b = 2', 'c = 3']);
    expect(() => extractRegion(parseAnnotatedSource(text), 'three')).toThrow(RangeError);
  });

  it.each(['# @end', '# @region a\nx', '# @region a\n# @region b\n# @end'])(
    'rejects unbalanced markers in %j',
    (broken) => {
      expect(() => parseAnnotatedSource(broken)).toThrow(SyntaxError);
    },
  );
});

describe('syntax coloring', () => {
  const kinds = (language: ProgrammingLanguageId, line: string) =>
    getLanguageAdapter(language)
      .tokenize(line)
      .filter(({ text }) => text.trim() !== '')
      .map(({ kind, text }) => `${kind}:${text}`);

  it('classifies Python', () => {
    expect(kinds('python', 'car_a = Car("red")  # new')).toEqual([
      'plain:car_a',
      'plain: = ',
      'type:Car',
      'plain:(',
      'string:"red"',
      'plain:)  ',
      'comment:# new',
    ]);
    expect(kinds('python', 'def start(self):').slice(0, 2)).toEqual([
      'keyword:def',
      'function:start',
    ]);
  });

  it('classifies TypeScript', () => {
    expect(kinds('typescript', 'const carA = new Car();').slice(0, 5)).toEqual([
      'keyword:const',
      'plain:carA',
      'plain: = ',
      'keyword:new',
      'type:Car',
    ]);
    expect(kinds('typescript', 'return 10 / 2; // half')).toContain('comment:// half');
  });

  it('knows the words of a class that guards its data', () => {
    expect(kinds('typescript', 'get balance(): number {')).toEqual([
      'keyword:get',
      'function:balance',
      'plain:(): ',
      'plain:number',
      'plain: {',
    ]);
    expect(kinds('typescript', 'return this.#balance;')).toEqual([
      'keyword:return',
      'constant:this',
      'plain:.',
      'plain:#',
      'plain:balance',
      'plain:;',
    ]);
    expect(kinds('python', 'raise ValueError("no")')[0]).toBe('keyword:raise');
    expect(kinds('typescript', 'export class BeanMachine implements CoffeeMachine {')).toContain(
      'keyword:implements',
    );
    expect(kinds('typescript', 'export interface CoffeeMachine {').slice(0, 2)).toEqual([
      'keyword:export',
      'keyword:interface',
    ]);
  });

  it('knows the words of inheritance and polymorphism in TypeScript', () => {
    const words = (line: string) =>
      kinds('typescript', line).filter((token) => !token.startsWith('plain:'));
    expect(words('export class Truck extends Vehicle {')).toEqual([
      'keyword:export',
      'keyword:class',
      'type:Truck',
      'keyword:extends',
      'type:Vehicle',
    ]);
    expect(words('super(6);')).toEqual(['constant:super', 'number:6']);
    expect(words('protected override pay(amount: number): void {')).toEqual([
      'keyword:protected',
      'keyword:override',
      'function:pay',
      'keyword:void',
    ]);
    expect(words('function checkout(payment: PaymentMethod) {').slice(0, 2)).toEqual([
      'keyword:function',
      'function:checkout',
    ]);
    expect(words('for (const item of playlist) if (item instanceof Song) {')).toEqual([
      'keyword:for',
      'keyword:const',
      'keyword:of',
      'keyword:if',
      'keyword:instanceof',
      'type:Song',
    ]);
    expect(words('import { type CoffeeMachine } from "./coffee.ts";').slice(0, 2)).toEqual([
      'keyword:import',
      'keyword:type',
    ]);
  });

  it('classifies JavaScript, and leaves the words that only TypeScript has as plain names', () => {
    expect(kinds('javascript', 'const carA = new Car();').slice(0, 5)).toEqual([
      'keyword:const',
      'plain:carA',
      'plain: = ',
      'keyword:new',
      'type:Car',
    ]);
    expect(kinds('javascript', 'export class Truck extends Vehicle {').slice(0, 4)).toEqual([
      'keyword:export',
      'keyword:class',
      'type:Truck',
      'keyword:extends',
    ]);
    for (const word of ['interface', 'implements', 'override', 'protected', 'readonly', 'type']) {
      expect(kinds('typescript', word), word).toEqual([`keyword:${word}`]);
      expect(kinds('javascript', word), word).toEqual([`plain:${word}`]);
    }
    expect(kinds('javascript', '/** @type {BankTransfer} */')).toEqual([
      'comment:/** @type {BankTransfer} */',
    ]);
    expect(kinds('javascript', 'this._speedUp(20); // replaces accelerate')).toContain(
      'comment:// replaces accelerate',
    );
  });

  it('classifies Java, where each name comes after its type', () => {
    const words = (line: string) =>
      kinds('java', line).filter((token) => !token.startsWith('plain:'));
    expect(kinds('java', 'Car carA = new Car("red");')).toEqual([
      'type:Car',
      'plain:carA',
      'plain: = ',
      'keyword:new',
      'type:Car',
      'plain:(',
      'string:"red"',
      'plain:);',
    ]);
    expect(words('public class Truck extends Vehicle {')).toEqual([
      'keyword:public',
      'keyword:class',
      'type:Truck',
      'keyword:extends',
      'type:Vehicle',
    ]);
    expect(words('private final List<String> history = new ArrayList<>();')).toEqual([
      'keyword:private',
      'keyword:final',
      'type:List',
      'type:String',
      'keyword:new',
      'type:ArrayList',
    ]);
    expect(words('protected void speedUp(int by) {')).toEqual([
      'keyword:protected',
      'keyword:void',
      'function:speedUp',
      'keyword:int',
    ]);
    expect(words('void main() {')).toEqual(['keyword:void', 'function:main']);
    expect(words('if (payment instanceof Card card) return null;')).toEqual([
      'keyword:if',
      'keyword:instanceof',
      'type:Card',
      'keyword:return',
      'constant:null',
    ]);
    expect(words('super(6);')).toEqual(['constant:super', 'number:6']);
  });

  it('colors an annotation of Java as one word, and leaves an @ in a string alone', () => {
    expect(kinds('java', '@Override')).toEqual(['keyword:@Override']);
    expect(kinds('java', '    @Override public String pay(int amount) {').slice(0, 4)).toEqual([
      'keyword:@Override',
      'keyword:public',
      'type:String',
      'function:pay',
    ]);
    expect(kinds('java', 'IO.println("@Override");')).toEqual([
      'plain:IO',
      'plain:.',
      'function:println',
      'plain:(',
      'string:"@Override"',
      'plain:);',
    ]);
    // Python and TypeScript have no such word, and their lines keep every character.
    expect(kinds('python', '@property')).toEqual(['plain:@', 'plain:property']);
  });

  it('leaves the words of other languages that Java lacks as plain names', () => {
    for (const word of ['override', 'readonly', 'function', 'let', 'of', 'def', 'self']) {
      expect(kinds('java', word), word).toEqual([`plain:${word}`]);
    }
    for (const word of ['interface', 'implements', 'protected', 'final', 'static', 'var']) {
      expect(kinds('java', word), word).toEqual([`keyword:${word}`]);
    }
  });

  /**
   * C# writes types, methods and properties with a capital letter, so the colors follow the place
   * of a word: after `new`, `class` or a colon it is a type, before `(` a method, before a name its
   * type, and after a dot a member.
   */
  it('classifies C#, where a capital letter does not tell a type from a member', () => {
    const words = (line: string) =>
      kinds('csharp', line).filter((token) => !token.startsWith('plain:'));
    expect(kinds('csharp', 'var carA = new Car("red");')).toEqual([
      'keyword:var',
      'plain:carA',
      'plain: = ',
      'keyword:new',
      'type:Car',
      'plain:(',
      'string:"red"',
      'plain:);',
    ]);
    expect(words('public class Truck : Vehicle')).toEqual([
      'keyword:public',
      'keyword:class',
      'type:Truck',
      'type:Vehicle',
    ]);
    expect(words('public Truck() : base(6)')).toEqual([
      'keyword:public',
      'type:Truck',
      'constant:base',
      'number:6',
    ]);
    expect(words('public override string Honk()')).toEqual([
      'keyword:public',
      'keyword:override',
      'keyword:string',
      'function:Honk',
    ]);
    expect(words('return base.Honk() + " toot";')).toEqual([
      'keyword:return',
      'constant:base',
      'function:Honk',
      'string:" toot"',
    ]);
    expect(words('private readonly List<int> _history = [];')).toEqual([
      'keyword:private',
      'keyword:readonly',
      'type:List',
      'keyword:int',
    ]);
    // A property is a member, and its accessors are keywords.
    expect(words('public int Balance { get; private set; }')).toEqual([
      'keyword:public',
      'keyword:int',
      'keyword:get',
      'keyword:private',
      'keyword:set',
    ]);
    expect(words('if (payment is Card card) return null;')).toEqual([
      'keyword:if',
      'keyword:is',
      'type:Card',
      'keyword:return',
      'constant:null',
    ]);
    expect(words('Sample? backup = null;')).toEqual(['type:Sample', 'constant:null']);
    expect(words('foreach (Media item in playlist)')).toEqual([
      'keyword:foreach',
      'type:Media',
      'keyword:in',
    ]);
    expect(words('using static Payments.Cashier;')).toEqual([
      'keyword:using',
      'keyword:static',
      'type:Payments',
      'type:Cashier',
    ]);
    expect(kinds('csharp', 'Ticket.Fare = 12;').slice(0, 3)).toEqual([
      'plain:Ticket',
      'plain:.',
      'plain:Fare',
    ]);
    // A name in lower case is a variable, but before `(` it is called, as a delegate is.
    expect(words('report(5);')).toEqual(['function:report', 'number:5']);
  });

  it('colors an interpolated string of C# as one string, with its values', () => {
    expect(kinds('csharp', 'Console.WriteLine($"{shared.Text} {own.Text}");')).toEqual([
      'plain:Console',
      'plain:.',
      'function:WriteLine',
      'plain:(',
      'string:$"{shared.Text} {own.Text}"',
      'plain:);',
    ]);
    expect(kinds('csharp', '/// <summary>A sample.</summary>')).toEqual([
      'comment:/// <summary>A sample.</summary>',
    ]);
    // The other languages have no such string: the dollar stays a sign of its own.
    expect(kinds('typescript', 'x = $"a";')).toEqual([
      'plain:x',
      'plain: = ',
      'plain:$',
      'string:"a"',
      'plain:;',
    ]);
  });

  it('leaves the words of other languages that C# lacks as plain names', () => {
    for (const word of ['def', 'self', 'let', 'function', 'extends', 'implements', 'super']) {
      expect(kinds('csharp', word), word).toEqual([`plain:${word}`]);
    }
    expect(kinds('csharp', '@Override')).toEqual(['plain:@', 'plain:Override']);
    for (const word of ['virtual', 'override', 'namespace', 'sealed', 'internal', 'var']) {
      expect(kinds('csharp', word), word).toEqual([`keyword:${word}`]);
    }
  });

  it('colors a block comment in TypeScript, also before code on the same line', () => {
    expect(kinds('typescript', '/** Measures a sample while it waits. */')).toEqual([
      'comment:/** Measures a sample while it waits. */',
    ]);
    expect(kinds('typescript', '/* first */ let x = 1;').slice(0, 2)).toEqual([
      'comment:/* first */',
      'keyword:let',
    ]);
    expect(kinds('typescript', '/* never closed')).toEqual(['comment:/* never closed']);
    expect(kinds('typescript', 'const half = "/*" / 2;')).toEqual([
      'keyword:const',
      'plain:half',
      'plain: = ',
      'string:"/*"',
      'plain:/',
      'number:2',
      'plain:;',
    ]);
  });

  it('keeps unusual characters intact', () => {
    const line = `x = "don't" / 'a' # ف`;
    const joined = getLanguageAdapter('python')
      .tokenize(line)
      .map(({ text }) => text)
      .join('');
    expect(joined).toBe(line);
  });
});
