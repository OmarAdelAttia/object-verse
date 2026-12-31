import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useVehicleSession } from '@/features/lessons/inheritance/session.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/inheritance';

const family = () => screen.getByRole('region', { name: 'Vehicle family' });
const caption = () => within(family()).getByRole('status');

/** Finds a statement that syntax colors have split into several elements. */
const statement = (code: string) =>
  screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === code);

/** The text that a screen reader reads: without the parts that are hidden from it. */
function spoken(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

/** An object below its blueprint: a group with its name and without buttons. */
function bayOf(object: string) {
  const bay = within(family())
    .getAllByRole('group', { name: object })
    .find((group) => within(group).queryAllByRole('button').length === 0);
  if (!bay) throw new Error(`No picture of ${object}`);
  return bay;
}

/** The buttons of an object: the other group with its name. */
function controlsOf(object: string) {
  const controls = within(family())
    .getAllByRole('group', { name: object })
    .find((group) => within(group).queryAllByRole('button').length > 0);
  if (!controls) throw new Error(`No buttons for ${object}`);
  return controls;
}

const blueprint = (owner: string) => within(family()).getByRole('group', { name: owner });

/** The rows of a blueprint that ran, with the order that screen readers hear. */
const ranIn = (owner: string) =>
  within(blueprint(owner))
    .getAllByRole('listitem')
    .map(spoken)
    .filter((row) => / \(ran (first|second)\)/.test(row));

/** Reads one row of the state table, one cell for each object that is built. */
function stateOf(field: string): string[] {
  const row = screen.getByRole('row', { name: new RegExp(`^${field}`) });
  return within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent.replace(' (changed)', '').replace(/\p{Cf}/gu, ''));
}

/** Opens a step of the lesson with movement off, so that every picture shows its end at once. */
async function openStep(step: string) {
  usePreferences.setState({ motion: 'off' });
  const app = await renderApp(`${LESSON}/${step}`);
  const press = async (object: string, button: string, times = 1) => {
    for (let time = 0; time < times; time += 1) {
      await app.user.click(within(controlsOf(object)).getByRole('button', { name: button }));
    }
  };
  return { ...app, press };
}

describe('the vehicle family', () => {
  it('starts with four blueprints and nothing built', async () => {
    await openStep('family');
    expect(caption()).toHaveTextContent(
      'The blueprints are ready: Vehicle, and below it Car, Motorcycle and Truck. Nothing is built yet.',
    );
    for (const owner of ['Vehicle', 'Car', 'Motorcycle', 'Truck']) {
      expect(blueprint(`${owner} blueprint`)).toBeInTheDocument();
    }
    for (const object of ['The car', 'The motorcycle', 'The truck']) {
      expect(within(bayOf(object)).getByText('Not built yet')).toBeInTheDocument();
      expect(within(controlsOf(object)).getAllByRole('button').map(spoken)).toEqual(['Build']);
    }
    expect(screen.getByText('Nothing is built yet.')).toBeInTheDocument();
    expect(within(family()).queryByText('No change')).toBeNull();
  });

  it('builds the truck in two parts, Truck first and Vehicle inside it', async () => {
    const { press } = await openStep('family');
    await press('The truck', 'Build');
    expect(caption()).toHaveTextContent(
      'The truck was built. Truck handed 6 wheels to Vehicle, and Vehicle set them and a speed of 0. Then Truck added an empty cargo bed.',
    );
    expect(ranIn('Truck blueprint')).toEqual([
      'Hands 6 wheels to Vehicle, then adds an empty cargo bed (ran first)',
    ]);
    expect(ranIn('Vehicle blueprint')).toEqual(['Sets the wheels and a speed of 0 (ran second)']);
    expect(spoken(bayOf('The truck'))).toContain('6 wheels 0 km/h Crates: 0 of 3');
    expect(statement('truck = Truck()')).toBeInTheDocument();
    expect(screen.getByText('Build the truck')).toHaveTextContent('(done)');
    // The focus leaves the button that is gone for its group, where Tab reaches the methods.
    expect(controlsOf('The truck')).toHaveFocus();
    expect(within(controlsOf('The truck')).getAllByRole('button').map(spoken)).toEqual([
      'Accelerate',
      'Brake',
      'Honk',
      'Load',
    ]);
    // An object that is not built has nothing that could change.
    expect(within(family()).queryByText('No change')).toBeNull();

    await press('The car', 'Build');
    expect(within(bayOf('The truck')).getByText('No change')).toBeInTheDocument();
    expect(within(bayOf('The car')).queryByText('No change')).toBeNull();
    expect(screen.getByText('Build the car')).toHaveTextContent('(done)');
  });

  it('finds accelerate of the car in Vehicle, after it was not in Car', async () => {
    const { press } = await openStep('shared');
    await press('The car', 'Build');
    await press('The car', 'Accelerate');
    expect(caption()).toHaveTextContent(
      'Car writes no accelerate, so the call moved up to Vehicle and ran its accelerate. The car went from 0 to 10 km/h.',
    );
    expect(within(blueprint('Car blueprint')).getByText('Not here')).toBeInTheDocument();
    expect(ranIn('Vehicle blueprint')).toEqual(['Accelerate: 10 km/h faster (ran first)']);
    expect(stateOf('Speed')).toEqual(['10 km/h']);
    expect(statement('car.accelerate()')).toBeInTheDocument();
    expect(screen.getByText('Let the car accelerate')).toHaveTextContent('(done)');

    await press('The car', 'Honk');
    expect(caption()).toHaveTextContent(
      'Car writes no honk, so the call moved up to Vehicle and ran its honk. The car honked: beep.',
    );
    expect(within(bayOf('The car')).getAllByRole('listitem').map(spoken)).toEqual([
      'Vehicle says beep',
    ]);
    expect(screen.getByText('Let the car honk')).toHaveTextContent('(done)');
  });

  it('runs the own accelerate of the motorcycle instead of the one of Vehicle', async () => {
    const { press } = await openStep('experiment');
    await press('The motorcycle', 'Build');
    await press('The motorcycle', 'Accelerate');
    expect(caption()).toHaveTextContent(
      'Motorcycle writes accelerate itself, so its own accelerate ran. The accelerate of Vehicle did not run. The motorcycle went from 0 to 20 km/h.',
    );
    expect(ranIn('Motorcycle blueprint')).toEqual([
      'Accelerate: 20 km/h faster (ran first) Instead of Vehicle',
    ]);
    expect(within(blueprint('Vehicle blueprint')).getByText('Did not run')).toBeInTheDocument();
    expect(within(blueprint('Motorcycle blueprint')).getByText('Instead of Vehicle')).toBeVisible();
    expect(stateOf('Speed')).toEqual(['20 km/h']);
  });

  it('lets the horn of the truck call the one of Vehicle first, with super', async () => {
    const { press } = await openStep('experiment');
    await press('The truck', 'Build');
    await press('The truck', 'Honk');
    expect(caption()).toHaveTextContent(
      'Truck writes honk itself. Its honk first called the honk of Vehicle with super. The truck honked: beep, then toot.',
    );
    expect(ranIn('Truck blueprint')).toEqual(['Honk: beep, then toot (ran first) Adds to Vehicle']);
    expect(ranIn('Vehicle blueprint')).toEqual(['Honk: beep (ran second)']);
    expect(within(bayOf('The truck')).getAllByRole('listitem').map(spoken)).toEqual([
      'Vehicle says beep',
      'Truck says toot',
    ]);
    expect(screen.getByText('Let the truck honk')).toHaveTextContent('(done)');
  });

  it('loads crates only onto the truck, until its bed is full', async () => {
    const { press } = await openStep('experiment');
    await press('The truck', 'Build');
    await press('The truck', 'Load');
    expect(caption()).toHaveTextContent('The truck has one more crate: 1 of 3.');
    expect(screen.getByText('Load a crate onto the truck')).toHaveTextContent('(done)');
    await press('The truck', 'Load', 3);
    expect(caption()).toHaveTextContent(
      'The bed of the truck is full: 3 of 3 crates. Nothing changed.',
    );
    expect(within(bayOf('The truck')).getByText('Bed full')).toBeInTheDocument();
    expect(stateOf('Crates')).toEqual(['3 of 3']);

    await press('The car', 'Build');
    await press('The car', 'Load');
    expect(caption()).toHaveTextContent(
      'The call looked in Car and then in Vehicle, and neither writes load. The program stops with an error. Nothing changed.',
    );
    expect(within(blueprint('Car blueprint')).getByText('Not here')).toBeInTheDocument();
    expect(within(blueprint('Vehicle blueprint')).getByText('Not here')).toBeInTheDocument();
    expect(spoken(within(bayOf('The car')).getByText('Not found'))).toBe('Load Not found');
    expect(screen.getByText(/raises AttributeError/)).toBeInTheDocument();
    expect(screen.getByText('Try to load the car or the motorcycle')).toHaveTextContent('(done)');
    // The state table shows a car without a cargo bed, not a car with no crates.
    expect(stateOf('Crates')).toEqual(['No cargo bed', '3 of 3']);
  });

  it('keeps the top speed, stops, and says when a brake changes nothing', async () => {
    const { press } = await openStep('experiment');
    await press('The car', 'Build');
    await press('The car', 'Accelerate', 7);
    expect(caption()).toHaveTextContent(
      'The car stays at its top speed of 60 km/h. Nothing changed.',
    );
    expect(within(bayOf('The car')).getByText('Top speed')).toBeInTheDocument();
    await press('The car', 'Brake');
    expect(caption()).toHaveTextContent('The car stopped from 60 km/h.');
    await press('The car', 'Brake');
    expect(caption()).toHaveTextContent('The car was standing already. Nothing changed.');
    expect(stateOf('Speed')).toEqual(['0 km/h']);
  });

  // The compiler of TypeScript refuses the load before the program runs. JavaScript meets it later.
  it.each([
    ['typescript', /error TS2339/, 'The compiler refuses the call before the program runs.'],
    ['javascript', /throws TypeError/, 'The program stops with an error.'],
  ] as const)(
    'names everything as %s does in Developer mode',
    async (programmingLanguage, refusal, stop) => {
      usePreferences.setState({ mode: 'developer', programmingLanguage });
      const { user } = await openStep('experiment');
      await user.click(screen.getByRole('tab', { name: 'State' }));
      expect(blueprint('Class Truck')).toHaveTextContent('class Truck extends Vehicle {');
      expect(blueprint('Class Truck')).toHaveTextContent('super(6)');
      await user.click(screen.getByRole('button', { name: 'new Truck()' }));
      await user.click(screen.getByRole('button', { name: 'new Car()' }));
      await user.click(screen.getByRole('button', { name: 'truck.honk()' }));
      expect(within(blueprint('Class Truck')).getByText('calls super')).toBeInTheDocument();
      expect(screen.getByText('truck: Truck')).toBeInTheDocument();
      expect(stateOf('cargo')).toEqual(['no such field', '0']);
      await user.click(screen.getByRole('button', { name: 'car.load()' }));
      expect(screen.getByText(refusal)).toBeInTheDocument();
      expect(caption()).toHaveTextContent(
        `The call looked in Car and then in Vehicle, and neither writes load. ${stop} Nothing changed.`,
      );
    },
  );

  it('names everything as Java does in Developer mode, whose compiler refuses the load of the car', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'java' });
    const { user } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(blueprint('Class Truck')).toHaveTextContent('class Truck extends Vehicle {');
    expect(blueprint('Class Truck')).toHaveTextContent('super(6)');
    await user.click(screen.getByRole('button', { name: 'new Truck()' }));
    await user.click(screen.getByRole('button', { name: 'new Car()' }));
    expect(screen.getByText('Truck truck')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'car.load()' }));
    expect(screen.getByText(/error: cannot find symbol/)).toBeInTheDocument();
    expect(caption()).toHaveTextContent(
      'The call looked in Car and then in Vehicle, and neither writes load. The compiler refuses the program, so it never runs. Nothing changed.',
    );
  });

  // C# names the base class after a colon, hands the wheels to it with `base`, and starts the names
  // of methods and properties with a capital.
  it('names everything as C# does in Developer mode, whose compiler refuses the load of the car', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'csharp' });
    const { user } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(blueprint('Class Truck')).toHaveTextContent('class Truck : Vehicle');
    expect(blueprint('Class Truck')).toHaveTextContent(': base(6)');
    await user.click(screen.getByRole('button', { name: 'new Truck()' }));
    await user.click(screen.getByRole('button', { name: 'new Car()' }));
    await user.click(screen.getByRole('button', { name: 'truck.Honk()' }));
    expect(caption()).toHaveTextContent(
      'Truck writes Honk itself. Its Honk first called the Honk of Vehicle with base.',
    );
    expect(within(blueprint('Class Truck')).getByText('calls base')).toBeInTheDocument();
    expect(screen.getByText('Truck truck')).toBeInTheDocument();
    expect(stateOf('Cargo')).toEqual(['no such field', '0']);
    await user.click(screen.getByRole('button', { name: 'car.Load()' }));
    expect(screen.getByText(/error CS1061: does not contain a definition/)).toBeInTheDocument();
    expect(caption()).toHaveTextContent(
      'The call looked in Car and then in Vehicle, and neither writes Load. The compiler refuses the program, so it never runs. Nothing changed.',
    );
  });

  it('starts again with an empty garage', async () => {
    const { user, press } = await openStep('experiment');
    await press('The truck', 'Build');
    await user.click(screen.getByRole('button', { name: 'Start again with an empty garage' }));
    expect(within(bayOf('The truck')).getByText('Not built yet')).toBeInTheDocument();
    expect(useVehicleSession.getState().timeline.lastIndex).toBe(0);
  });
});

describe('the code of the vehicle family', () => {
  /** What the page says above the output of a program, and the output itself. */
  async function outputOf(program: string) {
    let element: HTMLElement | null = await screen.findByRole('region', { name: program });
    while (element && !element.querySelector('samp')) element = element.parentElement;
    const output = element?.querySelector('samp');
    if (!output) throw new Error(`No output below ${program}`);
    return { label: output.previousElementSibling?.textContent, text: output.textContent };
  }

  // C# calls the constructor of the class above with `base`, so its programs are named after it.
  it.each([
    ['python', 'super', 'Prints', '40\nAttributeError'],
    ['typescript', 'super', 'Prints', 'ReferenceError'],
    [
      'java',
      'super',
      'The compiler refuses it',
      [
        'error: constructor Vehicle in class Vehicle cannot be applied to given types;',
        '  required: int',
        '  found:    no arguments',
        '  reason: actual and formal argument lists differ in length',
      ].join('\n'),
    ],
    [
      'csharp',
      'base',
      'The compiler refuses it',
      "error CS7036: There is no argument given that corresponds to the required parameter 'wheels' of 'Vehicle.Vehicle(int)'",
    ],
  ] as const)(
    'shows in %s what becomes of the bus that forgets %s, and of its repair',
    async (programmingLanguage, keyword, label, text) => {
      usePreferences.setState({ programmingLanguage });
      await openStep('code');
      expect(await outputOf(`Forgets ${keyword}`)).toEqual({ label, text });
      expect(await outputOf(`Calls ${keyword} first`)).toEqual({ label: 'Prints', text: '40\n0' });
    },
  );
});

describe('the prediction of the vehicle family', () => {
  it('asks first, then accelerates the motorcycle', async () => {
    const { user } = await openStep('predict');
    await user.click(screen.getByRole('radio', { name: 'By 20 km/h, with its own instructions' }));
    await user.click(screen.getByRole('button', { name: 'Try it with the motorcycle' }));
    expect(caption()).toHaveTextContent('Motorcycle writes accelerate itself');
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveAccessibleDescription(
      /The call starts at the class of the object/,
    );
  });
});

describe('the tickets of a bus company', () => {
  it('start over with the lesson, at the first fare', async () => {
    const { user, startOver } = await openStep('transfer');
    const fares = () => screen.getByRole('group', { name: 'Fare in Ticket' });
    await user.click(within(fares()).getByRole('button', { name: '12' }));
    await startOver();
    expect(within(fares()).getByRole('button', { name: '12' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(
      screen.getByText('Ticket asks a fare of 10. Change the fare and watch the four prices.'),
    ).toHaveAttribute('role', 'status');
  });

  it('follow a new fare, and climb two levels for the student ticket', async () => {
    const { user } = await openStep('transfer');
    // The page has other status messages, which are empty while nothing happens.
    const sentences = () =>
      screen
        .getAllByRole('status')
        .map(({ textContent }) => textContent)
        .filter(Boolean);
    // Each part names only the buttons that it has.
    const ask = 'Ask a ticket for its price and follow the call.';
    expect(sentences()).toEqual([
      'Ticket asks a fare of 10. Change the fare and watch the four prices.',
      ask,
    ]);
    const fares = screen.getByRole('group', { name: 'Fare in Ticket' });
    await user.click(within(fares).getByRole('button', { name: '12' }));
    expect(within(fares).getByRole('button', { name: '12' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // A screen reader announces the first part only: the sentence of the second names no number.
    expect(sentences()).toEqual([
      'The fare in Ticket is now 12. Prices: Ticket 12, reduced ticket 6, student ticket 6, free ticket 0.',
      ask,
    ]);
    expect(statement('Ticket.fare = 12')).toBeInTheDocument();

    // Both parts show the one fare of Ticket, as all tickets reach it.
    const asking = screen.getByRole('group', { name: 'Ask for the price of' });
    await user.click(within(asking).getByRole('button', { name: 'Student ticket' }));
    expect(sentences()).toContain(
      'Student ticket writes no price, so the call moved up to Reduced ticket. It called the price of Ticket with super and halved it: 6.',
    );
    expect(statement('student.price()')).toBeInTheDocument();
    await user.click(within(asking).getByRole('button', { name: 'Reduced ticket' }));
    expect(sentences()).toContain(
      'Reduced ticket writes price itself. It called the price of Ticket with super and halved it: 6.',
    );
    await user.click(within(asking).getByRole('button', { name: 'Free ticket' }));
    expect(sentences()).toContain('Free ticket writes price itself: 0.');
  });

  // C# names the property and the method with a capital, and calls the class above with `base`.
  it('name the property, the method and the call of the class above as C# does', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'csharp' });
    const { user } = await openStep('transfer');
    const fares = screen.getByRole('group', { name: 'Fare in Ticket' });
    expect(fares).toHaveTextContent('Ticket.Fare =');
    await user.click(within(fares).getByRole('button', { name: '12' }));
    expect(statement('Ticket.Fare = 12;')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'student.Price()' }));
    expect(
      screen.getByText(
        'StudentTicket writes no Price, so the call moved up to ReducedTicket. It called the Price of Ticket with base and halved it: 6.',
      ),
    ).toBeInTheDocument();
  });

  it('name the classes as the code does in Developer mode', async () => {
    usePreferences.setState({ mode: 'developer' });
    const { user } = await openStep('transfer');
    await user.click(screen.getByRole('button', { name: 'student.price()' }));
    expect(screen.getByText(/^StudentTicket writes no price/)).toBeInTheDocument();
  });
});

describe('the vehicle family in Arabic', () => {
  it('counts the wheels as Arabic does and keeps Western digits', async () => {
    usePreferences.setState({ motion: 'off' });
    const { user } = await renderApp('/ar/learn/inheritance/family');
    const workbench = screen.getByRole('region', { name: 'عائلة المركبات' });
    const controls = within(workbench)
      .getAllByRole('group', { name: 'الشاحنة' })
      .find((group) => within(group).queryAllByRole('button').length > 0)!;
    await user.click(within(controls).getByRole('button', { name: 'ابنِ' }));
    expect(within(workbench).getByRole('status')).toHaveTextContent(/6 عجلات/);
    const row = screen.getByRole('row', { name: /^العجلات/ });
    // A right-to-left mark first, because a value may begin with a number.
    expect(
      within(row)
        .getAllByRole('cell')[0]
        ?.textContent.replace(/ \(.+\)$/u, ''),
    ).toBe('\u200f6');
  });
});

describe('the quiz of the vehicle family', () => {
  it('writes the code in its questions as code', async () => {
    await renderApp(`${LESSON}/quiz`);
    // The question is named by the words alone, and its code looks like code.
    const question = screen.getByRole('group', {
      name: /^Question 4 of 7\s*The class Car writes no method brake\. What happens when the program calls car\.brake\(\)\?$/,
    });
    // The name of the method is code too, so that C# can spell it `Brake` (ADR 0027).
    const code = [...question.querySelectorAll('legend code')];
    expect(code.map(({ textContent }) => textContent)).toEqual(['brake', 'car.brake()']);
    expect(code[1]).toHaveAttribute('dir', 'ltr');
    expect(screen.queryByText(/`/)).toBeNull();
  });

  it('spells the method of its question for C#', async () => {
    usePreferences.setState({ programmingLanguage: 'csharp' });
    await renderApp(`${LESSON}/quiz`);
    const question = screen.getByRole('group', { name: /^Question 4 of 7/ });
    const code = [...question.querySelectorAll('legend code')];
    expect(code.map(({ textContent }) => textContent)).toEqual(['Brake', 'car.Brake()']);
  });

  it('writes the code in its answers as code', async () => {
    await renderApp(`${LESSON}/quiz`);
    // The answer is read without the marks, and its names in the code look like code.
    const answer = screen.getByRole('radio', {
      name: 'A truck is a vehicle, so Truck extends Vehicle',
    });
    const code = [...(answer.closest('label')?.querySelectorAll('code') ?? [])];
    expect(code.map(({ textContent }) => textContent)).toEqual(['Truck', 'Vehicle']);
    expect(code[0]).toHaveAttribute('dir', 'ltr');
  });
});
