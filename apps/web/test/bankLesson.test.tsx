import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useBankSession } from '@/features/lessons/encapsulation/session.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/encapsulation';

const bank = () => screen.getByRole('region', { name: 'Bank' });
const caption = () => within(bank()).getByRole('status');
const machine = () => within(bank()).getAllByRole('group', { name: 'Cash machine' });
const amountField = () => screen.getByRole('textbox', { name: 'Amount' });

/** Finds a statement that syntax colors have split into several elements. */
const statement = (code: string) =>
  screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === code);

/** A check of the cash machine, with the result that only screen readers hear. */
const check = (label: string) =>
  within(bank())
    .getAllByRole('listitem')
    .find((item) => item.textContent.startsWith(label));

/** Reads one row of the state table, for the cash box and the cash machine. */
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
  /** Types an amount and presses one of the buttons of an object. */
  const ask = async (object: 'Cash box' | 'Cash machine', action: string, amount: string) => {
    await app.user.clear(amountField());
    await app.user.type(amountField(), amount);
    await app.user.click(controlsOf(object).getByRole('button', { name: action }));
  };
  return { ...app, ask };
}

/** The controls are the second group of an object's name. The first is its picture. */
function controlsOf(object: 'Cash box' | 'Cash machine') {
  const groups = screen.getAllByRole('group', { name: object });
  const controls = groups.find((group) => within(group).queryAllByRole('button').length > 0);
  if (!controls) throw new Error(`No buttons for ${object}`);
  return within(controls);
}

describe('the bank', () => {
  it('starts with two objects that hold the same and keep their rules', async () => {
    await openStep('machines');
    expect(caption()).toHaveTextContent(
      'The cash box and the cash machine both start with 100, and both lists start with that amount.',
    );
    expect(stateOf('Balance')).toEqual(['100', '100']);
    expect(stateOf('List of changes')).toEqual(['100', '100']);
    expect(within(bank()).getAllByText('Keeps its rules')).toHaveLength(2);
    expect(within(machine()[0]!).getByText('Ready')).toBeInTheDocument();
    expect(statement('box = CashBox(100)')).toBeInTheDocument();
    expect(statement('account = BankAccount(100)')).toBeInTheDocument();
  });

  it('lets anybody write the balance of the cash box, which then contradicts its list', async () => {
    const { ask } = await openStep('write');
    await ask('Cash box', 'Write as balance', '1000');
    expect(caption()).toHaveTextContent(
      'The balance of the cash box was overwritten, from 100 to 1,000. Nothing checked it',
    );
    expect(caption()).toHaveTextContent('but its list adds up to 100.');
    expect(stateOf('Balance')).toEqual(['1,000', '100']);
    expect(stateOf('The list adds up to')).toEqual(['100, not 1,000', '100']);
    expect(within(bank()).getByText('The list adds up to 100')).toBeInTheDocument();
    expect(within(bank()).getByText('No change')).toBeInTheDocument();
    expect(screen.getByText('Write 1000 into the cash box')).toHaveTextContent('(done)');
  });

  it('refuses to have its balance written, before any check', async () => {
    const { ask } = await openStep('write');
    await ask('Cash machine', 'Write as balance', '1000');
    expect(caption()).toHaveTextContent(
      'Refused: nobody can write the balance of the cash machine. It stays 100.',
    );
    const inside = within(bank()).getByRole('group', { name: 'Inside the cash machine' });
    expect(within(inside).getAllByText(': not checked', { exact: false })).toHaveLength(3);
    expect(within(bank()).getByText('The balance cannot be written')).toBeInTheDocument();
    expect(screen.getByText(/raises AttributeError/)).toBeInTheDocument();
    expect(stateOf('Balance')).toEqual(['100', '100']);
  });

  it('pays out after every check passed, and the list grows with the balance', async () => {
    const { ask } = await openStep('experiment');
    await ask('Cash machine', 'Take out', '30');
    expect(caption()).toHaveTextContent(
      'The cash machine paid out 30. Its balance went from 100 to 70.',
    );
    const inside = within(bank()).getByRole('group', { name: 'Inside the cash machine' });
    expect(within(inside).getAllByText(': passed', { exact: false })).toHaveLength(3);
    expect(within(bank()).getByText('Paid out 30')).toBeInTheDocument();
    expect(stateOf('Balance')).toEqual(['100', '70']);
    expect(stateOf('List of changes')).toEqual(['100', '100, -30']);
    expect(screen.getByText('Take money out of the cash machine')).toHaveTextContent('(done)');
    // Without invisible marks between the numbers, a search in the page finds "100, -30".
    const row = screen.getByRole('row', { name: /^List of changes/ });
    expect(within(row).getAllByRole('cell')[1]).toHaveTextContent(/^100, -30 \(changed\)$/u);
  });

  it('names the check that failed and changes nothing', async () => {
    const { ask } = await openStep('experiment');
    await ask('Cash machine', 'Take out', '600');
    expect(caption()).toHaveTextContent(
      'Refused: the cash machine pays at most 500 at once, and 600 is more. Its balance stays 100.',
    );
    expect(check('At most 500 at once')).toHaveTextContent('At most 500 at once: failed');
    expect(check('Covered by the balance')).toHaveTextContent(
      'Covered by the balance: not checked',
    );
    expect(stateOf('Balance')).toEqual(['100', '100']);

    await ask('Cash machine', 'Pay in', '-50');
    expect(caption()).toHaveTextContent('only takes amounts above 0, and -50 is not');
    expect(screen.getByText('Ask the cash machine for more than it allows')).toHaveTextContent(
      '(done)',
    );
    expect(screen.getByText('Give the cash machine an amount of 0 or less')).toHaveTextContent(
      '(done)',
    );
  });

  it('lets the cash box go below zero without asking', async () => {
    const { ask } = await openStep('experiment');
    await ask('Cash box', 'Take out', '1200');
    expect(caption()).toHaveTextContent(
      'The cash box paid out 1,200. Its balance went from 100 to -1,100. The cash box is now below zero, at -1,100.',
    );
    expect(within(bank()).getByText('Below zero')).toBeInTheDocument();
    expect(within(bank()).getByText('Nothing checked this')).toBeInTheDocument();
    expect(screen.getByText('Take more out of the cash box than it holds')).toHaveTextContent(
      '(done)',
    );
  });

  it('explains an amount it cannot read, and records nothing', async () => {
    const { user, ask } = await openStep('experiment');
    await ask('Cash machine', 'Pay in', '12.5');
    expect(amountField()).toHaveFocus();
    expect(amountField()).toHaveAttribute('aria-invalid', 'true');
    expect(amountField()).toHaveAccessibleDescription(
      'Enter a whole number from -1,000,000 to 1,000,000.',
    );
    expect(useBankSession.getState().timeline.lastIndex).toBe(0);

    await user.click(screen.getByRole('button', { name: '600' }));
    expect(amountField()).toHaveValue('600');
    expect(amountField()).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('button', { name: '600' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('reads digits as an Arabic keyboard types them', async () => {
    const { ask } = await openStep('experiment');
    await ask('Cash machine', 'Pay in', '٥٠');
    expect(stateOf('Balance')).toEqual(['100', '150']);
  });

  it.each([
    ['typescript', /error TS2540: read-only property/],
    ['javascript', /throws TypeError/],
  ] as const)(
    'names everything as %s does in Developer mode',
    async (programmingLanguage, refusal) => {
      usePreferences.setState({ mode: 'developer', programmingLanguage });
      const { user, ask } = await openStep('experiment');
      await user.click(screen.getByRole('tab', { name: 'State' }));
      expect(screen.getByText('box: CashBox')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'account.withdraw(50)' })).toBeInTheDocument();
      await ask('Cash machine', 'account.balance = 75', '75');
      expect(stateOf('balance')).toEqual(['100', '100']);
      expect(stateOf('history')).toEqual(['[100]', '[100]']);
      expect(within(bank()).getByText('has a getter and no setter')).toBeInTheDocument();
      expect(screen.getByText(refusal)).toBeInTheDocument();
    },
  );

  it('names everything as Java does in Developer mode, whose compiler refuses writing the balance', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'java' });
    const { user, ask } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(screen.getByText('CashBox box')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'account.withdraw(50)' })).toBeInTheDocument();
    await ask('Cash machine', 'account.balance = 75', '75');
    expect(stateOf('balance')).toEqual(['100', '100']);
    expect(screen.getByText(/error: balance has private access/)).toBeInTheDocument();
    expect(
      within(bank()).getByText('is private, and the class offers only a getter'),
    ).toBeInTheDocument();
  });

  // In C# the balance is a property, whose set accessor the account keeps private.
  it('names everything as C# does in Developer mode, whose compiler refuses writing the balance', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'csharp' });
    const { user, ask } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(screen.getByText('CashBox box')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'account.Withdraw(50)' })).toBeInTheDocument();
    await ask('Cash machine', 'account.Balance = 75', '75');
    expect(stateOf('Balance')).toEqual(['100', '100']);
    expect(stateOf('History')).toEqual(['[100]', '[100]']);
    expect(screen.getByText(/error CS0272: the set accessor is inaccessible/)).toBeInTheDocument();
    expect(
      within(bank()).getByText('is a property whose set accessor is private'),
    ).toBeInTheDocument();
  });

  it('starts again with 100 each', async () => {
    const { user, ask } = await openStep('experiment');
    await ask('Cash box', 'Pay in', '50');
    await user.click(screen.getByRole('button', { name: 'Start again with 100 each' }));
    expect(stateOf('Balance')).toEqual(['100', '100']);
  });
});

describe('the prediction of the bank', () => {
  it('asks first, then lets the cash machine refuse 150', async () => {
    const { user } = await openStep('predict');
    await user.click(screen.getByRole('radio', { name: 'Pays the 100 it holds' }));
    await user.click(screen.getByRole('button', { name: 'Ask for 150 and see' }));
    expect(caption()).toHaveTextContent(
      'Refused: the cash machine holds only 100, which does not cover 150. Nothing changed.',
    );
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveAccessibleDescription(
      /does all of it or nothing/,
    );
  });
});

describe('the meter', () => {
  it('starts over with the lesson, with the rule holding in both meters', async () => {
    const { user, startOver } = await openStep('transfer');
    const [weakSpot] = screen.getAllByRole('group', { name: 'Buttons of the meter' });
    await user.click(within(weakSpot!).getByRole('button', { name: 'Set credit to 100' }));
    expect(screen.getAllByText('The rule holds: 20 = 20 − 0')).toHaveLength(1);
    await startOver();
    expect(screen.getAllByText('The rule holds: 20 = 20 − 0')).toHaveLength(2);
  });

  it('breaks its rule with set credit, and keeps it once set credit is gone', async () => {
    const { user } = await openStep('transfer');
    const [weakSpot, repair] = screen.getAllByRole('group', { name: 'Buttons of the meter' });
    expect(screen.getAllByText('The rule holds: 20 = 20 − 0')).toHaveLength(2);

    await user.click(within(weakSpot!).getByRole('button', { name: 'Top up 10' }));
    await user.click(within(weakSpot!).getByRole('button', { name: 'Set credit to 100' }));
    // The focus stays on the button, so the rule has to be a status message to be heard.
    expect(screen.getAllByRole('status').map(({ textContent }) => textContent)).toContain(
      'The rule is broken: 100 ≠ 30 − 0',
    );
    expect(statement('meter.set_credit(100)')).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: 'Give the credit a private name' }));
    const changed = screen.getAllByRole('group', { name: 'Buttons of the meter' })[1]!;
    expect(within(changed).getByRole('button', { name: 'Set credit to 100' })).toBeInTheDocument();
    expect(screen.getByText(/Set credit is still part of the meter/)).toBeInTheDocument();

    await user.click(
      screen.getByRole('radio', {
        name: 'Remove set credit, so that only top up and use change the credit',
      }),
    );
    const repaired = screen.getAllByRole('group', { name: 'Buttons of the meter' })[1]!;
    expect(within(repaired).queryByRole('button', { name: 'Set credit to 100' })).toBeNull();
    await user.click(within(repaired).getByRole('button', { name: 'Use 5' }));
    expect(screen.getByText('The rule holds: 15 = 20 − 5')).toBeInTheDocument();
    expect(repair).not.toBeInTheDocument();
  });
});

describe('the bank in Arabic', () => {
  it('uses Western digits and keeps a list of changes in reading order', async () => {
    usePreferences.setState({ motion: 'off' });
    const { user } = await renderApp('/ar/learn/encapsulation/experiment');
    const field = screen.getByRole('textbox', { name: 'المبلغ' });
    await user.clear(field);
    await user.type(field, '30');
    const groups = screen.getAllByRole('group', { name: 'الصرّاف الآلي' });
    const controls = groups.find((group) => within(group).queryAllByRole('button').length > 0)!;
    await user.click(within(controls).getByRole('button', { name: 'اسحب' }));
    const workbench = screen.getByRole('region', { name: 'البنك' });
    expect(within(workbench).getByRole('status')).toHaveTextContent(
      'صرف الصرّاف الآلي 30. وتغيّر رصيده من 100 إلى 70.',
    );
    const row = screen.getByRole('row', { name: /^قائمة التغييرات/ });
    const [, account] = within(row).getAllByRole('cell');
    // Right-to-left mark first, then every number isolated, so that -30 stays one piece.
    expect(account?.textContent.replace(/ \(.+\)$/u, '')).toBe(
      '\u200f\u2066100\u2069، \u2066\u200e-30\u2069',
    );
  });
});
