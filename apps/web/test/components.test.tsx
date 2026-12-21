import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from '@/components/IconButton.tsx';
import { RichText } from '@/components/RichText.tsx';
import { Tabs } from '@/components/Tabs.tsx';
import { resolveMotionLevel } from '@/hooks/useMotionLevel.ts';

describe('RichText', () => {
  it('renders emphasis and code, with code from left to right', () => {
    render(<RichText>{'A **class** has `start()`.'}</RichText>);
    expect(screen.getByText('class').tagName).toBe('STRONG');
    expect(screen.getByText('start()')).toHaveAttribute('dir', 'ltr');
  });

  it('never turns content into other elements', () => {
    const { container } = render(<RichText>{'<img src=x onerror=alert(1)> ** lonely'}</RichText>);
    expect(container.children).toHaveLength(0);
    expect(container).toHaveTextContent('<img src=x onerror=alert(1)> ** lonely');
  });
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
