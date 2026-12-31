import {
  PaymentEngine,
  Timeline,
  type PaymentCommand,
  type PaymentObject,
} from '@objectverse/simulation-engine';
import { renderHook, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { usePlayer } from '@/features/lessons/polymorphism/player.ts';
import { usePaymentSession } from '@/features/lessons/polymorphism/session.ts';
import { usePaymentNarration } from '@/features/lessons/polymorphism/usePaymentNarration.ts';
import { createI18n, loadDictionary } from '@/i18n/i18n.ts';
import { usePreferences } from '@/stores/preferences.ts';
import { renderApp } from './renderApp.tsx';

const LESSON = '/en/learn/polymorphism';

const workbench = () => screen.getByRole('region', { name: 'Checkout' });
const caption = () => within(workbench()).getByRole('status');
const till = (name = 'The checkout') => within(workbench()).getByRole('group', { name });
/** A way to pay in the list below the checkout, named by its kind. */
const wayTo = (name: string) => within(workbench()).getByRole('group', { name });

/** Finds a statement that syntax colors have split into several elements. */
const statement = (code: string) =>
  screen.getByText((_, element) => element?.tagName === 'CODE' && element.textContent === code);

/**
 * The text that a screen reader reads: without the parts that are hidden from it, and with a pause
 * between blocks, which `textContent` would run together.
 */
function spoken(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  for (const hidden of copy.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
  for (const block of copy.querySelectorAll('div, p, li, ul')) {
    block.prepend(' ');
    block.append(' ');
  }
  return copy.textContent.replace(/\s+/g, ' ').trim();
}

/** The cells of the money row in the state table, one for each way to pay. */
const moneyCells = (field = 'Money left') =>
  within(screen.getByRole('row', { name: new RegExp(`^${field}`) })).getAllByRole('cell');
const money = (field?: string) =>
  moneyCells(field).map((cell) =>
    cell.textContent.replace(' (changed)', '').replace(/\p{Cf}/gu, ''),
  );

/** Opens a step of the lesson with movement off, so that every picture shows its end at once. */
async function openStep(step: string) {
  usePreferences.setState({ motion: 'off' });
  const app = await renderApp(`${LESSON}/${step}`);
  const handOver = (kind: string) =>
    app.user.click(
      within(screen.getByRole('group', { name: 'Hand over' })).getByRole('radio', { name: kind }),
    );
  const pay = async (times = 1) => {
    for (let time = 0; time < times; time += 1) {
      await app.user.click(screen.getByRole('button', { name: 'Pay 18' }));
    }
  };
  return { ...app, handOver, pay };
}

describe('the checkout', () => {
  it('opens with the bill and the four ways to pay of the shop', async () => {
    await openStep('checkout');
    expect(caption()).toHaveTextContent(
      'The checkout asks for 18. Four ways to pay are ready: the card, cash, the phone wallet and the bank transfer.',
    );
    expect(spoken(till())).toBe(
      'The checkout Bill 18 Pay 18, please. Receipt Nobody has paid yet.',
    );
    const choices = within(screen.getByRole('group', { name: 'Hand over' })).getAllByRole('radio');
    expect(choices.map((choice) => choice.getAttribute('value'))).toEqual([
      'card',
      'cash',
      'wallet',
      'transfer',
    ]);
    expect(screen.getByRole('radio', { name: 'Card' })).toBeChecked();
    for (const kind of ['Card', 'Cash', 'Phone wallet', 'Bank transfer']) {
      expect(wayTo(kind)).toBeInTheDocument();
    }
    // The instant transfer belongs to the prediction. Before it, nothing mentions it.
    expect(within(workbench()).queryByText('Instant transfer')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add the instant transfer' })).toBeNull();
    expect(money()).toEqual(['40', '30', '25', '60']);
    expect(within(workbench()).queryByText('No change')).toBeNull();
  });

  it('asks the card with the same words as any other, and prints the answer of the card', async () => {
    const { pay } = await openStep('checkout');
    await pay();
    expect(caption()).toHaveTextContent(
      'The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank approved the payment of 18. The card has 22 left.',
    );
    expect(within(wayTo('Card')).getByText('Asked to pay')).toBeInTheDocument();
    expect(spoken(wayTo('Card'))).toContain('Pays Asks the bank to agree (ran)');
    // Only the new amount is read, not the one that it replaced.
    expect(spoken(wayTo('Card'))).toContain('Money 22');
    expect(spoken(till())).toContain('Receipt Approved by the bank');
    expect(money()).toEqual(['22', '30', '25', '60']);
    expect(moneyCells()[0]).toHaveTextContent('(changed)');
    for (const kind of ['Cash', 'Phone wallet', 'Bank transfer']) {
      expect(within(wayTo(kind)).getByText('No change')).toBeInTheDocument();
    }
    expect(statement('checkout(card, 18)')).toBeInTheDocument();
    expect(screen.getByText('Pay with the card')).toHaveTextContent('(done)');
  });

  it('lets every way to pay answer in its own way', async () => {
    const { handOver, pay } = await openStep('checkout');
    await handOver('Cash');
    await pay();
    expect(caption()).toHaveTextContent(
      'Cash handed over 20 and got 2 back. The purse has 12 left.',
    );
    expect(spoken(till())).toContain('Receipt Handed over 20, 2 back');
    await handOver('Phone wallet');
    await pay();
    expect(caption()).toHaveTextContent(
      'The checkout scanned the code, and the wallet paid 18. It has 7 left.',
    );
    expect(spoken(till())).toContain('Receipt Paid by phone');
    await handOver('Bank transfer');
    await pay();
    expect(caption()).toHaveTextContent(
      'The checkout asked the bank transfer to pay, without asking what it is. It answered in its own way. The transfer of 18 is on its way and arrives tomorrow. The account has 42 left.',
    );
    expect(spoken(till())).toContain('Receipt Pending until tomorrow');
    expect(money()).toEqual(['40', '12', '7', '42']);
    for (const task of ['Pay with cash', 'Pay with the phone wallet', 'Pay by bank transfer']) {
      expect(screen.getByText(task)).toHaveTextContent('(done)');
    }
  });

  it('keeps the money of a way to pay that says no, which each says in its own words', async () => {
    const { handOver, pay } = await openStep('refusal');
    await handOver('Cash');
    await pay(2);
    expect(caption()).toHaveTextContent(
      'The purse holds only 12, less than the bill. Nothing changed.',
    );
    expect(spoken(till())).toContain('Receipt Not enough cash');
    expect(spoken(wayTo('Cash'))).toContain('Money 12 Not enough');
    expect(moneyCells()[1]).not.toHaveTextContent('(changed)');
    expect(screen.getByText('Pay with cash until it says no')).toHaveTextContent('(done)');

    await handOver('Phone wallet');
    await pay(2);
    expect(caption()).toHaveTextContent(
      'The wallet has only 7 and asks to be topped up first. Nothing changed.',
    );
    expect(spoken(till())).toContain('Receipt Top up the wallet first');
    expect(screen.getByText('Pay with the phone wallet until it says no')).toHaveTextContent(
      '(done)',
    );
    // The card says no only after two payments, in the words of the bank.
    await handOver('Card');
    await pay(3);
    expect(caption()).toHaveTextContent(
      'The bank declined: the card has only 4, less than the bill. Nothing changed.',
    );
    expect(screen.queryByRole('button', { name: 'Add the instant transfer' })).toBeNull();
  });

  it('starts again with the four ways to pay and their money', async () => {
    const { user, pay } = await openStep('checkout');
    await pay();
    await user.click(screen.getByRole('button', { name: 'Start again with the four ways to pay' }));
    expect(money()).toEqual(['40', '30', '25', '60']);
    expect(spoken(till())).toContain('Nobody has paid yet.');
    expect(usePaymentSession.getState().timeline.lastIndex).toBe(0);
  });
});

describe('the instant transfer', () => {
  it('waits for its place, and the checkout does not change when it comes', async () => {
    const { user } = await openStep('experiment');
    expect(spoken(within(workbench()).getByRole('list'))).toContain(
      'Instant transfer Not added yet',
    );
    await user.click(screen.getByRole('button', { name: 'Add the instant transfer' }));
    expect(caption()).toHaveTextContent(
      'The shop added the instant transfer, a kind of bank transfer, with 60 in its account. The checkout did not change.',
    );
    expect(spoken(till())).toContain(
      'Receipt A new way to pay was added. The checkout did not change.',
    );
    expect(within(wayTo('Instant transfer')).getByText('New')).toBeInTheDocument();
    expect(spoken(wayTo('Instant transfer'))).toContain(
      'Instant transfer a kind of bank transfer Money 60',
    );
    expect(screen.getByRole('radio', { name: 'Instant transfer' })).toBeChecked();
    // The pressed button is gone, and the focus waits on paying with what was added.
    expect(screen.queryByRole('button', { name: 'Add the instant transfer' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Pay 18' })).toHaveFocus();
    expect(statement('instant = InstantTransfer(60)')).toBeInTheDocument();
  });

  it('runs its own pay, and the one of the bank transfer does not run', async () => {
    const { user, handOver, pay } = await openStep('experiment');
    await user.click(screen.getByRole('button', { name: 'Add the instant transfer' }));
    await pay();
    expect(caption()).toHaveTextContent(
      'The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The transfer of 18 arrived at once. The account has 42 left.',
    );
    expect(spoken(wayTo('Instant transfer'))).toContain(
      'Pays Sends the money, which arrives at once (ran) Instead of the bank transfer From the bank transfer Did not run Sends the money, which arrives tomorrow',
    );
    expect(spoken(till())).toContain('Receipt Arrived at once');

    await handOver('Bank transfer');
    await pay();
    expect(spoken(till())).toContain('Receipt Pending until tomorrow');
    expect(screen.getByText('Pay with the ordinary bank transfer as well')).toHaveTextContent(
      '(done)',
    );
    expect(money()).toEqual(['40', '30', '25', '42', '42']);

    await handOver('Instant transfer');
    await pay(3);
    expect(caption()).toHaveTextContent(
      'The bank refused the instant transfer: the account has only 6, less than the bill. Nothing changed.',
    );
    expect(spoken(till())).toContain('Receipt Refused by the bank');
    expect(screen.getByText('Pay with the instant transfer until it says no')).toHaveTextContent(
      '(done)',
    );
  });

  // JavaScript has no word that marks a method that replaces another one.
  it.each([
    ['typescript', 'override pay(amount)'],
    ['javascript', 'pay(amount)'],
  ] as const)(
    'names everything as %s does in Developer mode',
    async (programmingLanguage, pays) => {
      usePreferences.setState({ mode: 'developer', programmingLanguage });
      const { user } = await openStep('experiment');
      await user.click(screen.getByRole('tab', { name: 'State' }));
      expect(spoken(till('The function checkout'))).toContain('return payment.pay(bill);');
      expect(spoken(wayTo('Class Card'))).toBe('card: Card money 40 Pays pay(amount)');
      await user.click(screen.getByRole('button', { name: 'new InstantTransfer(60)' }));
      expect(spoken(wayTo('Class InstantTransfer'))).toBe(
        `instant: InstantTransfer extends BankTransfer money 60 Pays ${pays} overrides From the bank transfer pay(amount) New`,
      );
      expect(screen.getByRole('radio', { name: 'instant' })).toBeChecked();
      await user.click(screen.getByRole('button', { name: 'checkout(instant, 18)' }));
      expect(spoken(till('The function checkout'))).toContain('Returned "arrived"');
      expect(money('money')).toEqual(['40', '30', '25', '60', '42']);
    },
  );

  it('writes the objects as Java declares them, with the type before the name', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'java' });
    const { user } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(spoken(wayTo('Class Card'))).toMatch(/^Card card money 40 /);
    await user.click(screen.getByRole('button', { name: 'new InstantTransfer(60)' }));
    expect(spoken(wayTo('Class InstantTransfer'))).toMatch(
      /^InstantTransfer instant InstantTransfer extends BankTransfer money 60 /,
    );
    await user.click(screen.getByRole('button', { name: 'checkout(instant, 18)' }));
    expect(spoken(till('The method checkout'))).toContain('Returned "arrived"');
  });

  // C# lets a subclass replace only a `virtual` method, and the method that replaces it says
  // `override`. A member cannot have the name of its class, so `Checkout` is a method of `Cashier`.
  it('writes the objects and the methods as C# declares them', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'csharp' });
    const { user } = await openStep('experiment');
    await user.click(screen.getByRole('tab', { name: 'State' }));
    expect(spoken(till('The method Checkout'))).toContain('return payment.Pay(bill);');
    expect(spoken(wayTo('Class Card'))).toBe('Card card Money 40 Pays Pay(amount)');
    expect(spoken(wayTo('Class BankTransfer'))).toBe(
      'BankTransfer transfer Money 60 Pays virtual Pay(amount)',
    );
    await user.click(screen.getByRole('button', { name: 'new InstantTransfer(60)' }));
    expect(spoken(wayTo('Class InstantTransfer'))).toBe(
      'InstantTransfer instant InstantTransfer : BankTransfer Money 60 Pays override Pay(amount) overrides From the bank transfer virtual Pay(amount) New',
    );
    await user.click(screen.getByRole('button', { name: 'Checkout(instant, 18)' }));
    expect(spoken(till('The method Checkout'))).toContain('Returned "arrived"');
    expect(money('Money')).toEqual(['40', '30', '25', '60', '42']);
  });

  it('writes the subclass as Python does', async () => {
    usePreferences.setState({ mode: 'developer', programmingLanguage: 'python' });
    const { user } = await openStep('experiment');
    await user.click(screen.getByRole('button', { name: 'InstantTransfer(60)' }));
    expect(spoken(wayTo('Class InstantTransfer'))).toContain(
      'instant: InstantTransfer InstantTransfer(BankTransfer) money 60 Pays pay(amount) overrides',
    );
    await user.click(screen.getByRole('radio', { name: 'cash' }));
    await user.click(screen.getByRole('button', { name: 'checkout(cash, 18)' }));
    expect(spoken(till('The function checkout'))).toContain('Returned "handed 20, change 2"');
  });
});

describe('the prediction of the checkout', () => {
  it('shows the instant transfer, asks first, and then lets it pay', async () => {
    const { user } = await openStep('predict');
    expect(wayTo('Instant transfer')).toBeInTheDocument();
    await user.click(
      screen.getByRole('radio', { name: 'Works unchanged, and the money arrives at once' }),
    );
    await user.click(screen.getByRole('button', { name: 'Pay with the instant transfer' }));
    expect(caption()).toHaveTextContent('so the way of the ordinary bank transfer did not run');
    expect(screen.getByRole('region', { name: 'What happened' })).toHaveAccessibleDescription(
      /You were right\. The checkout called pay as always/,
    );
  });

  it('adds the instant transfer to what the learner paid before, which stays', async () => {
    usePaymentSession.getState().run({ type: 'pay', target: 'card' });
    const { user } = await openStep('predict');
    expect(spoken(within(workbench()).getByRole('list'))).toContain(
      'Instant transfer Not added yet',
    );
    await user.click(
      screen.getByRole('radio', { name: 'Works unchanged, and the money arrives at once' }),
    );
    await user.click(screen.getByRole('button', { name: 'Pay with the instant transfer' }));
    expect(money()).toEqual(['22', '30', '25', '60', '42']);
    expect(usePaymentSession.getState().timeline.commands).toEqual([
      { type: 'pay', target: 'card' },
      { type: 'add', target: 'instant' },
      { type: 'pay', target: 'instant' },
    ]);
  });
});

describe('the media player', () => {
  it('starts over with the lesson, with three items in both parts', async () => {
    const { user, startOver } = await openStep('transfer');
    await user.click(screen.getByRole('button', { name: 'Add a radio station' }));
    await startOver();
    for (const group of screen.getAllByRole('group', { name: 'Play' })) {
      expect(
        within(group)
          .getAllByRole('button')
          .map(({ textContent }) => textContent),
      ).toEqual(['Song', 'Film', 'Podcast']);
    }
    expect(
      screen.getByText('The player has three items. Add a radio station and play it.'),
    ).toHaveAttribute('role', 'status');
  });

  /** The page has other status messages, which are empty while nothing happens. */
  const sentences = () =>
    screen
      .getAllByRole('status')
      .map(({ textContent }) => textContent)
      .filter(Boolean);
  const buttonsOf = (group: HTMLElement) =>
    within(group)
      .getAllByRole('button')
      .map(({ textContent }) => textContent);

  it('plays a new kind without a change in the player, in both parts', async () => {
    const { user } = await openStep('transfer');
    const own = 'Press Play on an item and see whose play runs.';
    expect(sentences()).toEqual([
      'The player has three items. Add a radio station and play it.',
      own,
    ]);
    const [first, second] = screen.getAllByRole('group', { name: 'Play' });
    if (!first || !second) throw new Error('Two parts with Play buttons');
    expect(buttonsOf(first)).toEqual(['Song', 'Film', 'Podcast']);

    await user.click(screen.getByRole('button', { name: 'Add a radio station' }));
    expect(sentences()).toEqual([
      'A radio station joined the playlist. The player did not change.',
      own,
    ]);
    expect(statement('playlist.append(Radio())')).toBeInTheDocument();
    // The focus moves on to playing what was added, in the part where it was added.
    expect(within(first).getByRole('button', { name: 'Radio station' })).toHaveFocus();
    // Both parts show the one playlist.
    expect(buttonsOf(second)).toEqual(['Song', 'Film', 'Podcast', 'Radio station']);
    expect(screen.queryByRole('button', { name: 'Add a radio station' })).toBeNull();

    await user.click(within(first).getByRole('button', { name: 'Radio station' }));
    expect(sentences()[0]).toBe(
      'The radio station ran its own play: it joins the live broadcast. The player did not ask what it is.',
    );
    expect(within(first).getByRole('button', { name: 'Radio station' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(within(second).getByRole('button', { name: 'Song' }));
    expect(sentences()[1]).toBe(
      'The song writes no play, so the play of Media ran: it plays from the start. The player did not ask what it is.',
    );
    const [, media] = screen.getAllByRole('group', { name: 'Media' });
    if (!media) throw new Error('A Media class in the second part');
    expect(spoken(media)).toContain('Plays from the start (ran)');
  });

  it('finds the radio station in the playlist when the learner comes back', async () => {
    usePlayer.setState({ hasRadio: true });
    await openStep('transfer');
    expect(sentences()[0]).toBe(
      'The radio station is in the playlist already. Press Play on it and see whose play runs.',
    );
    expect(screen.queryByRole('button', { name: 'Add a radio station' })).toBeNull();
    for (const group of screen.getAllByRole('group', { name: 'Play' })) {
      expect(buttonsOf(group)).toEqual(['Song', 'Film', 'Podcast', 'Radio station']);
    }
  });

  // The part asks which method runs, so its heading writes the method as code, as each language
  // spells it.
  it.each([
    ['typescript', 'Whose play?', 'play'],
    ['csharp', 'Whose Play?', 'Play'],
  ] as const)(
    'writes the method in its heading as code in %s',
    async (programmingLanguage, heading, code) => {
      usePreferences.setState({ programmingLanguage });
      await openStep('transfer');
      const title = screen.getByRole('heading', { level: 2, name: heading });
      expect(within(title).getByText(code).tagName).toBe('CODE');
    },
  );

  // Java marks a method that replaces another one with the annotation that the compiler checks.
  // C# lets a subclass replace only a method that says `virtual`, and names methods with a capital.
  it.each([
    ['typescript', 'override play()', 'film.play()', 'play()'],
    ['javascript', 'play()', 'film.play()', 'play()'],
    ['java', '@Override play()', 'film.play()', 'play()'],
    ['csharp', 'override Play()', 'film.Play()', 'virtual Play()'],
  ] as const)(
    'names the classes and the calls as %s does in Developer mode',
    async (programmingLanguage, plays, call, base) => {
      usePreferences.setState({ mode: 'developer', programmingLanguage });
      const { user } = await openStep('transfer');
      const [first] = screen.getAllByRole('group', { name: 'Play' });
      if (!first) throw new Error('A part with Play buttons');
      await user.click(within(first).getByRole('button', { name: call }));
      expect(sentences()[0]).toBe(
        'The film ran its own play: it plays with subtitles. The player did not ask what it is.',
      );
      const [film] = screen.getAllByRole('group', { name: 'Class Film' });
      if (!film) throw new Error('A class Film');
      expect(spoken(film)).toBe(
        `Film a kind of media ${plays} (ran) overrides "plays with subtitles"`,
      );
      const [media] = screen.getAllByRole('group', { name: 'Class Media' });
      if (!media) throw new Error('A class Media');
      expect(spoken(media)).toContain(`${base} Did not run`);
    },
  );
});

describe('the checkout in Arabic', () => {
  it('phrases the payment in Arabic and keeps Western digits', async () => {
    usePreferences.setState({ motion: 'off' });
    const { user } = await renderApp('/ar/learn/polymorphism/checkout');
    await user.click(screen.getByRole('button', { name: 'ادفع 18' }));
    const workbench = screen.getByRole('region', { name: 'صندوق الدفع' });
    expect(within(workbench).getByRole('status')).toHaveTextContent(
      'وافق البنك على دفع 18. وبقي في البطاقة 22.',
    );
    const row = screen.getByRole('row', { name: /^المال المتبقي/ });
    // A right-to-left mark first, because a value begins with a number.
    expect(
      within(row)
        .getAllByRole('cell')[0]
        ?.textContent.replace(/ \(.+\)$/u, ''),
    ).toBe('\u200f22');
  });
});

describe('the sentences of the checkout', () => {
  const engine = new PaymentEngine();
  const pay = (target: PaymentObject): PaymentCommand => ({ type: 'pay', target });
  const add: PaymentCommand = { type: 'add', target: 'instant' };
  // One request for every kind of sentence: each answer, both ways that a class writes pay, and the
  // requests that the page never offers.
  const requests: PaymentCommand[] = [
    pay('instant'),
    pay('card'),
    pay('cash'),
    pay('wallet'),
    pay('transfer'),
    pay('card'),
    pay('card'),
    pay('cash'),
    pay('wallet'),
    add,
    add,
    pay('instant'),
    pay('instant'),
    pay('instant'),
    pay('instant'),
    pay('transfer'),
    pay('transfer'),
    pay('transfer'),
  ];
  const steps = Timeline.replay(engine, requests).steps;

  async function narratorIn(locale: 'en' | 'ar') {
    const i18n = await createI18n();
    await loadDictionary(i18n, locale, 'polymorphism');
    const wrapper = ({ children }: { readonly children: ReactNode }) => (
      <I18nextProvider i18n={i18n}>
        <MemoryRouter initialEntries={[`/${locale}`]}>
          <Routes>
            <Route path="/:locale" element={children} />
          </Routes>
        </MemoryRouter>
      </I18nextProvider>
    );
    return renderHook(() => usePaymentNarration(), { wrapper }).result.current;
  }

  it('tells every step in English', async () => {
    const narrate = await narratorIn('en');
    const told = steps.map((step) => narrate(step).join(' '));
    expect(told[1]).toBe('The instant transfer has not been added yet. Nothing changed.');
    expect(told[6]).toBe(
      'The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank approved the payment of 18. The card has 4 left.',
    );
    expect(told[7]).toBe(
      'The checkout asked the card to pay, without asking what it is. It answered in its own way. The bank declined: the card has only 4, less than the bill. Nothing changed.',
    );
    expect(told[11]).toBe('The instant transfer is there already. Nothing changed.');
    expect(told[15]).toBe(
      'The checkout asked the instant transfer to pay, without asking what it is. It is a kind of bank transfer with its own way to pay, so the way of the ordinary bank transfer did not run. The bank refused the instant transfer: the account has only 6, less than the bill. Nothing changed.',
    );
    expect(told[18]).toBe(
      'The checkout asked the bank transfer to pay, without asking what it is. It answered in its own way. The bank refused the bank transfer: the account has only 6, less than the bill. Nothing changed.',
    );
  });

  it('tells every step in Arabic, with a sentence for each way to pay', async () => {
    const narrate = await narratorIn('ar');
    const told = steps.map((step) => narrate(step).join(' '));
    for (const sentence of told) {
      // Every message has its words, and every number was put in.
      expect(sentence).not.toMatch(/narration\.|[{}]/);
      expect(sentence).toMatch(/\p{Script=Arabic}/u);
    }
    expect(told[0]).toBe(
      'يطلب صندوق الدفع 18. وأربع وسائل للدفع جاهزة: البطاقة والنقود ومحفظة الهاتف والتحويل البنكي.',
    );
    expect(told[3]).toBe(
      'طلب صندوق الدفع من النقود أن تدفع، دون أن يسأل ما هي. فأجابت على طريقتها. سلّمت النقود 20 وأخذت الباقي 2. وبقي من النقود 12.',
    );
    expect(told[5]).toContain('طلب صندوق الدفع من التحويل البنكي أن يدفع، دون أن يسأل ما هو.');
    expect(told[15]).toContain('رفض البنك التحويل الفوري: ليس في الحساب إلا 6');
    expect(told[18]).toContain('رفض البنك التحويل البنكي: ليس في الحساب إلا 6');
  });
});
