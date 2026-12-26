import { getLanguageAdapter } from '@objectverse/language-adapters';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BreakableCode } from '@/components/BreakableCode.tsx';
import { IconButton } from '@/components/IconButton.tsx';
import { InlineCode } from '@/components/InlineCode.tsx';
import { RichText } from '@/components/RichText.tsx';
import { Select } from '@/components/Select.tsx';
import { Tabs } from '@/components/Tabs.tsx';
import { Statement } from '@/features/code/CodeLine.tsx';
import { resolveMotionLevel } from '@/hooks/useMotionLevel.ts';

describe('RichText', () => {
  it('renders emphasis and code, with code from left to right', () => {
    render(<RichText>{'A **class** has `start()`.'}</RichText>);
    expect(screen.getByText('class').tagName).toBe('STRONG');
    expect(screen.getByText('start()')).toHaveAttribute('dir', 'ltr');
  });

  it('lets long code in a sentence wrap after a parenthesis, without changing its text', () => {
    render(<RichText>{'It writes `class InstantTransfer(BankTransfer)` first.'}</RichText>);
    const code = screen.getByText('class InstantTransfer(BankTransfer)');
    expect(code.tagName).toBe('CODE');
    expect(code.querySelectorAll('wbr')).toHaveLength(1);
  });

  it('never turns content into other elements', () => {
    const { container } = render(<RichText>{'<img src=x onerror=alert(1)> ** lonely'}</RichText>);
    expect(container.children).toHaveLength(0);
    expect(container).toHaveTextContent('<img src=x onerror=alert(1)> ** lonely');
  });
});

describe('BreakableCode', () => {
  const parts = (code: string) => {
    const { container } = render(
      <code>
        <BreakableCode code={code} />
      </code>,
    );
    return container.querySelector('code')?.innerHTML.split('<wbr>');
  };

  it.each([
    ['class InstantTransfer(BankTransfer)', ['class InstantTransfer(', 'BankTransfer)']],
    ['checkout(payment, 18)', ['checkout(', 'payment, 18)']],
    ['motorcycle.accelerate()', ['motorcycle', '.accelerate()']],
    ['playlist.push(new Radio());', ['playlist', '.push(', 'new Radio());']],
    ['items[0].play()', ['items[0]', '.play()']],
    ['super().__init__(4)', ['super()', '.__init__(4)']],
    ['payment.pay(bill)', ['payment', '.pay(bill)']],
    ['pay(amount)', ['pay(', 'amount)']],
    ['speed = 0.5', ['speed = 0.5']],
  ])(
    'breaks %s only after a parenthesis with more than a short argument, and before a member',
    (code, expected) => {
      expect(parts(code)).toEqual(expected);
    },
  );
});

describe('InlineCode', () => {
  it('is code from left to right that wraps only where code may, with its name unchanged', () => {
    render(
      <button type="button">
        <InlineCode code="account.withdraw(50)" />
      </button>,
    );
    const code = screen.getByText('account.withdraw(50)');
    expect(code.tagName).toBe('CODE');
    expect(code).toHaveAttribute('dir', 'ltr');
    expect(code.innerHTML.split('<wbr>')).toEqual(['account', '.withdraw(50)']);
    expect(screen.getByRole('button', { name: 'account.withdraw(50)' })).toBe(code.parentElement);
  });
});

describe('Statement', () => {
  /** The text between the places where the statement may wrap. */
  const lines = (code: Element) => {
    const parts: string[] = [];
    let line = '';
    const walk = (node: Node) => {
      if (node.nodeName === 'WBR') {
        parts.push(line);
        line = '';
      } else if (node.nodeType === Node.TEXT_NODE) line += node.textContent ?? '';
      else node.childNodes.forEach(walk);
    };
    walk(code);
    return [...parts, line];
  };

  it.each([
    ['python', 'account.withdraw(600)', ['account', '.withdraw(600)']],
    ['python', 'return payment.pay(bill)', ['return payment', '.pay(bill)']],
    ['typescript', 'playlist.push(new Radio());', ['playlist', '.push(', 'new Radio());']],
    ['python', 'box = CashBox(100)', ['box = CashBox(100)']],
  ] as const)(
    'in %s wraps %s only where code may, keeping its colors',
    (language, code, expected) => {
      render(<Statement adapter={getLanguageAdapter(language)}>{code}</Statement>);
      const statement = screen.getByText((_, element) => element?.tagName === 'CODE');
      expect(statement).toHaveTextContent(code);
      expect(statement).toHaveAttribute('dir', 'ltr');
      expect(lines(statement)).toEqual(expected);
      expect(statement.querySelector('span')).not.toBeNull();
    },
  );
});

describe('Tabs', () => {
  function Example() {
    const [active, setActive] = useState<'a' | 'b' | 'c'>('a');
    const tabs = (['a', 'b', 'c'] as const).map((id) => ({
      id,
      label: `Tab ${id}`,
      content: <p>Content {id}</p>,
    }));
    return <Tabs label="Example" tabs={tabs} active={active} onChange={setActive} />;
  }

  it('is one stop for the Tab key and moves with the arrow, Home and End keys', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Tab a' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Tab b', selected: true })).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: 'Tab b' })).toHaveTextContent('Content b');
    await user.keyboard('{End}{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Tab a', selected: true })).toHaveFocus();
    await user.keyboard('{ArrowLeft}{Home}x');
    expect(screen.getByRole('tab', { name: 'Tab a', selected: true })).toHaveFocus();
  });

  it('follows the reading direction', async () => {
    const user = userEvent.setup();
    render(
      <div dir="rtl" style={{ direction: 'rtl' }}>
        <Example />
      </div>,
    );
    await user.tab();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Tab b' })).toHaveFocus();
  });
});

describe('Select', () => {
  const SPEEDS = [0.5, 1, 2].map((value) => ({ value, label: `${value}×` }));

  it('has a name for screen readers and hands back the value of a choice, not its text', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<(value: number) => void>();
    render(<Select label="Speed" options={SPEEDS} value={1} onChange={onChange} />);
    const list = screen.getByRole('combobox', { name: 'Speed' });
    expect(list).toHaveDisplayValue('1×');
    await user.selectOptions(list, '2×');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
  });
});

it('IconButton stays focusable but does nothing while it is disabled', async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(<IconButton icon={Play} label="Play" onClick={onClick} isDisabled />);
  await user.tab();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('button', { name: 'Play' })).toHaveFocus();
  expect(onClick).not.toHaveBeenCalled();
});

it.each([
  ['system', true, 'reduced'],
  ['system', false, 'full'],
  ['full', true, 'full'],
  ['off', false, 'off'],
] as const)('motion "%s" with a system preference of %s is %s', (setting, system, level) => {
  expect(resolveMotionLevel(setting, system)).toBe(level);
});
