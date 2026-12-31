import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useHousing } from '@/features/lessons/abstraction/housing.ts';
import { useCoffeeSession } from '@/features/lessons/abstraction/session.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { languageList, renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/abstraction';

const machines = () => screen.getByRole('region', { name: 'Coffee machines' });
const caption = () => within(machines()).getByRole('status');
const seeInside = () => screen.getByRole('button', { name: 'See inside' });

/** Finds a statement that syntax colors have split into several elements. */
const statement = (code: string) =>
  screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === code);

/** The picture of a machine: a group with its name and without buttons. */
function pictureOf(machine: string) {
  const picture = within(machines())
    .getAllByRole('group', { name: machine })
    .find((group) => within(group).queryAllByRole('button').length === 0);
  if (!picture) throw new Error(`No picture of ${machine}`);
  return within(picture);
}

/** The buttons of a machine: the second group with its name. */
function controlsOf(machine: string) {
  const controls = within(machines())
    .getAllByRole('group', { name: machine })
    .find((group) => within(group).queryAllByRole('button').length > 0);
  if (!controls) throw new Error(`No buttons for ${machine}`);
  return within(controls);
}

/** Reads one row of the state table, for the bean machine and the capsule machine. */
function stateOf(field: string): string[] {
  const row = screen.getByRole('row', { name: new RegExp(`^${field}`) });
  return within(row)
    .getAllByRole('cell')
    .map((cell) => cell.textContent.replace(' (changed)', '').replace(/\p{Cf}/gu, ''));
}

/** The items of a list, as screen readers hear them. */
const itemsOf = (list: HTMLElement) =>
  within(list)
    .getAllByRole('listitem')
    .map(({ textContent }) => textContent);

/** Opens a step of the lesson with movement off, so that every picture shows its end at once. */
async function openStep(step: string) {
  usePreferences.setState({ motion: 'off' });
  const app = await renderApp(`${LESSON}/${step}`);
  const press = async (machine: string, button: string, times = 1) => {
    for (let time = 0; time < times; time += 1) {
      await app.user.click(controlsOf(machine).getByRole('button', { name: button }));
    }
  };
  return { ...app, press };
}

describe('the coffee machines', () => {
  it('start with two full tanks and fronts that look alike', async () => {
    await openStep('machines');
    expect(caption()).toHaveTextContent(
      'Both machines start with a full tank: water for 3 cups each.',
    );
    expect(stateOf('Water')).toEqual(['3 cups', '3 cups']);
    expect(pictureOf('Bean machine').getByText('Ready')).toBeInTheDocument();
    expect(pictureOf('Capsule machine').getByText('Ready')).toBeInTheDocument();
    expect(pictureOf('Bean machine').getByText('Water for 3 cups')).toBeInTheDocument();
    expect(statement('beans = BeanMachine()')).toBeInTheDocument();
    expect(statement('capsules = CapsuleMachine()')).toBeInTheDocument();
    // The housings are closed, so the steps inside are hidden from everybody.
    expect(seeInside()).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('group', { name: 'Inside the bean machine' })).toBeNull();
  });

  it('make a coffee with the same button, and the tasks count', async () => {
    const { press } = await openStep('machines');
    await press('Bean machine', 'Brew');
    expect(caption()).toHaveTextContent(
      'The bean machine made a cup of coffee. Water for 2 more cups is left.',
    );
    expect(pictureOf('Bean machine').getByText('Your coffee')).toBeInTheDocument();
    expect(pictureOf('Capsule machine').getByText('No change')).toBeInTheDocument();
    expect(stateOf('Water')).toEqual(['2 cups', '3 cups']);
    expect(statement('beans.brew()')).toBeInTheDocument();
    expect(screen.getByText('Make a coffee with the bean machine')).toHaveTextContent('(done)');

    await press('Capsule machine', 'Brew');
    expect(caption()).toHaveTextContent('The capsule machine made a cup of coffee.');
    expect(screen.getByText('Make a coffee with the capsule machine')).toHaveTextContent('(done)');
  });

  it('show their insides through a window, which records nothing', async () => {
    const { user, press } = await openStep('inside');
    await press('Capsule machine', 'Brew');
    await user.click(seeInside());
    expect(seeInside()).toHaveAttribute('aria-pressed', 'true');
    const inside = screen.getByRole('group', { name: 'Inside the capsule machine' });
    expect(itemsOf(inside)).toEqual(['Pierce: done', 'Heat: done', 'Pump: done']);
    // The other machine was not asked, so its lamps say nothing.
    const other = screen.getByRole('group', { name: 'Inside the bean machine' });
    expect(itemsOf(other)).toEqual(['Grind', 'Heat', 'Pump']);
    expect(useCoffeeSession.getState().timeline.lastIndex).toBe(1);

    await user.click(seeInside());
    expect(screen.queryByRole('group', { name: 'Inside the capsule machine' })).toBeNull();
    expect(useHousing.getState().isTransparent).toBe(false);
  });

  it('let a program do the steps of the bean machine by hand', async () => {
    const { press } = await openStep('inside');
    await press('Bean machine', 'By hand');
    expect(caption()).toHaveTextContent(
      'The program did the three steps of the bean machine itself: grind, heat and pump. The bean machine made a cup of coffee.',
    );
    const keys = pictureOf('Bean machine').getByRole('list', { name: 'Steps anybody can call' });
    expect(itemsOf(keys)).toEqual(['Grind: done', 'Heat: done', 'Pump: done']);
    expect(statement('beans.grind()')).toBeInTheDocument();
    expect(statement('beans.heat()')).toBeInTheDocument();
    expect(statement('beans.pump()')).toBeInTheDocument();
    expect(screen.getByText('Make a coffee by hand with the bean machine')).toHaveTextContent(
      '(done)',
    );
  });

  it('refuse the steps of the bean machine on the capsule machine, and nothing changes', async () => {
    const { press } = await openStep('inside');
    await press('Capsule machine', 'By hand');
    expect(caption()).toHaveTextContent(
      'The program stopped at its first line: the capsule machine has no step called grind. Nothing changed.',
    );
    const capsules = pictureOf('Capsule machine');
    expect(capsules.getByText('Its steps are private')).toBeInTheDocument();
    expect(capsules.getByText('No step called grind')).toBeInTheDocument();
    expect(capsules.getByText(': does not exist').parentElement).toHaveTextContent(
      'Grind: does not exist',
    );
    expect(screen.getByText(/raises AttributeError/)).toBeInTheDocument();
    expect(stateOf('Water')).toEqual(['3 cups', '3 cups']);
  });

  it('keep their promise when the tank is empty, and fill it again', async () => {
    const { user, press } = await openStep('experiment');
    await user.click(seeInside());
    await press('Bean machine', 'Brew', 4);
    expect(caption()).toHaveTextContent(
      'The bean machine made no coffee, because its tank is empty.',
    );
    expect(pictureOf('Bean machine').getByText('The tank is empty')).toBeInTheDocument();
    expect(pictureOf('Bean machine').getByText('Tank empty')).toBeInTheDocument();
    const inside = screen.getByRole('group', { name: 'Inside the bean machine' });
    expect(itemsOf(inside)).toEqual(['Grind: done', 'Heat: done', 'Pump: failed']);
    expect(stateOf('Water')).toEqual(['none', '3 cups']);
    expect(
      screen.getByText('Brew with the bean machine until it makes no coffee'),
    ).toHaveTextContent('(done)');

    await press('Bean machine', 'Fill');
    expect(caption()).toHaveTextContent(
      'The tank of the bean machine was filled. It holds water for 3 cups again.',
    );
    expect(screen.getByText('Fill an empty tank')).toHaveTextContent('(done)');
    await press('Bean machine', 'Fill');
    expect(caption()).toHaveTextContent(
      'The tank of the bean machine was full already. Nothing changed.',
    );
  });

  // The compiler of TypeScript refuses the missing step before the program runs, as that of Java.
  it.each([
    [
      'typescript',
      /error TS2339: property does not exist/,
      'The compiler refused the first line of the program',
    ],
    ['javascript', /throws TypeError/, 'The program stopped at its first line'],
  ] as const)(
    'names everything as %s does in Developer mode',
    async (programmingLanguage, refusal, stop) => {
      usePreferences.setState({ mode: 'developer', programmingLanguage });
      const { user, press } = await openStep('inside');
      await user.click(screen.getByRole('tab', { name: 'State' }));
      expect(screen.getByText('beans: BeanMachine')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'capsules.brew()' })).toBeInTheDocument();
      await user.click(seeInside());
      const inside = screen.getByRole('group', { name: 'Inside the capsule machine' });
      expect(itemsOf(inside)).toEqual(['#pierce()', '#heat()', '#pump()']);
      await press('Capsule machine', 'By hand');
      expect(stateOf('water')).toEqual(['3', '3']);
      expect(screen.getByText(refusal)).toBeInTheDocument();
      expect(caption()).toHaveTextContent(
        `${stop}: the capsule machine has no step called grind. Nothing changed.`,
      );
    },
  );

  it('names everything as Java does in Developer mode, whose compiler refuses the first step', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'java' });
    const { user, press } = await openStep('inside');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(screen.getByText('BeanMachine beans')).toBeInTheDocument();
    await press('Capsule machine', 'By hand');
    expect(caption()).toHaveTextContent(
      'The compiler refused the first line of the program: the capsule machine has no step called grind. Nothing changed.',
    );
    expect(screen.getByText(/error: cannot find symbol/)).toBeInTheDocument();
  });

  // C# starts the names of methods with a capital, and its compiler names the error by its number.
  it('names everything as C# does in Developer mode, whose compiler refuses the first step', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'csharp' });
    const { user, press } = await openStep('inside');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(screen.getByText('BeanMachine beans')).toBeInTheDocument();
    await press('Capsule machine', 'By hand');
    expect(caption()).toHaveTextContent(
      'The compiler refused the first line of the program: the capsule machine has no step called grind. Nothing changed.',
    );
    expect(screen.getByText(/error CS1061: does not contain a definition/)).toBeInTheDocument();
  });

  it('explains the contract in the programming language that the learner chooses', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'python' });
    const { user } = await openStep('machines');
    expect(screen.getByText(/In Python the contract is the protocol/)).toBeInTheDocument();
    await user.selectOptions(languageList(), 'TypeScript');
    expect(
      await screen.findByText(/In TypeScript the contract is the interface/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/In Python/)).not.toBeInTheDocument();
    await user.selectOptions(languageList(), 'JavaScript');
    expect(
      await screen.findByText(/JavaScript has no interfaces, so a comment describes the contract/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/In TypeScript/)).not.toBeInTheDocument();
  });

  it('starts again with full tanks', async () => {
    const { user, press } = await openStep('experiment');
    await press('Capsule machine', 'Brew', 2);
    await user.click(screen.getByRole('button', { name: 'Start again with full tanks' }));
    expect(stateOf('Water')).toEqual(['3 cups', '3 cups']);
  });
});

describe('the prediction of the coffee machines', () => {
  it('asks first, then tries the steps on the capsule machine', async () => {
    const { user } = await openStep('predict');
    await user.click(
      screen.getByRole('radio', {
        name: 'Stop at the first step, because the capsule machine has no step called grind',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Try it on the capsule machine' }));
    expect(caption()).toHaveTextContent(
      'The program stopped at its first line: the capsule machine has no step called grind.',
    );
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveAccessibleDescription(
      /written for the inside of the bean machine/,
    );
  });

  it('explains a guess with its marks as bold, and repeats the guess', async () => {
    const { user } = await openStep('predict');
    const guess = 'Pierce a capsule instead, because that means the same';
    await user.click(screen.getByRole('radio', { name: guess }));
    await user.click(screen.getByRole('button', { name: 'Try it on the capsule machine' }));
    const result = screen.getByRole('region', { name: 'What happened' });
    expect(result).toHaveAccessibleDescription(
      /Only Brew means the right thing on both machines\.$/,
    );
    expect(within(result).getByText('Brew').tagName).toBe('STRONG');
    expect(result).toHaveTextContent(`You predicted: ${guess}`);
    expect(result).not.toHaveTextContent('**');
  });
});

describe('the light switch', () => {
  it('starts over with the lesson, and keeps the housing of the machines', async () => {
    useHousing.setState({ isTransparent: true });
    const { user, startOver } = await openStep('transfer');
    const switches = () => screen.getAllByRole('button', { name: 'Switch' });
    await user.click(switches()[0]!);
    expect(switches()[0]).toHaveAttribute('aria-pressed', 'true');
    await startOver();
    for (const each of switches()) expect(each).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByText('The light is off.')).toHaveLength(2);
    // Like the language of the code, the housing is a choice of the view.
    expect(useHousing.getState().isTransparent).toBe(true);
  });

  it('keeps working with another bulb, until a bulb breaks its promise', async () => {
    const { user } = await openStep('transfer');
    const [swap, promise] = screen.getAllByRole('group', { name: 'Bulb in the lamp' });
    const [first, second] = screen.getAllByRole('button', { name: 'Switch' });
    // The page has other status messages, which are empty while nothing happens.
    const sentences = () =>
      screen
        .getAllByRole('status')
        .map(({ textContent }) => textContent)
        .filter(Boolean);
    expect(sentences()).toEqual(['The light is off.', 'The light is off.']);
    // Only the second part offers the smart bulb.
    expect(within(swap!).queryByRole('button', { name: 'Smart bulb' })).toBeNull();

    await user.click(first!);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    // The focus stays on the switch, so the sentence has to be a status message to be heard.
    expect(sentences()).toContain('The switch is on, and the filament bulb gives light.');
    expect(statement('bulb.light(True)')).toBeInTheDocument();
    await user.click(within(swap!).getByRole('button', { name: 'LED bulb' }));
    expect(first).toHaveAttribute('aria-pressed', 'false');
    expect(statement('bulb = LedBulb()')).toBeInTheDocument();
    await user.click(first!);
    expect(sentences()).toContain('The switch is on, and the LED bulb gives light.');

    await user.click(within(promise!).getByRole('button', { name: 'Smart bulb' }));
    await user.click(second!);
    expect(sentences()).toContain(
      'The switch is on, but the smart bulb gives no light. It breaks the promise of the switch.',
    );
    // Off and on again: the second switch-on lights it.
    await user.click(second!);
    await user.click(second!);
    expect(sentences()).toContain('The switch is on, and the smart bulb gives light.');
  });
});

describe('the coffee machines in Arabic', () => {
  it('counts the cups as Arabic does and keeps Western digits', async () => {
    usePreferences.setState({ motion: 'off' });
    const { user } = await renderApp('/ar/learn/abstraction/machines');
    const workbench = screen.getByRole('region', { name: 'آلات القهوة' });
    const controls = within(workbench)
      .getAllByRole('group', { name: 'آلة الحبوب' })
      .find((group) => within(group).queryAllByRole('button').length > 0)!;
    await user.click(within(controls).getByRole('button', { name: 'حضّر' }));
    expect(within(workbench).getByRole('status')).toHaveTextContent(
      'حضّرت آلة الحبوب كوب قهوة. وبقي ماء لكوبين.',
    );
    const row = screen.getByRole('row', { name: /^الماء/ });
    const [beans, capsules] = within(row).getAllByRole('cell');
    // A right-to-left mark first, because a value may begin with a number.
    expect(beans?.textContent.replace(/ \(.+\)$/u, '')).toBe('\u200fكوبان');
    expect(capsules?.textContent).toBe('\u200f3 أكواب');
  });
});
