import { act, render, screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StateTable, type InspectedObject } from '@/features/visualizer/StateTable.tsx';
import { activateLocale, createI18n } from '@/i18n/i18n.ts';

const CAPTION = 'The vehicles at this step';
const FIELDS = ['Wheels', 'Speed', 'Crates'];

/** A vehicle with these values. Only the truck has a cargo bed. */
const vehicle = (id: string, name: string, texts: readonly string[]): InspectedObject => ({
  id,
  name,
  identity: `object #${id}`,
  values: texts.map((text) => ({ text, isChanged: false, isAbsent: text === 'No cargo bed' })),
});

const CAR = vehicle('1', 'The car', ['4', '10 km/h', 'No cargo bed']);
const MOTORCYCLE = vehicle('2', 'The motorcycle', ['2', '0 km/h', 'No cargo bed']);
const TRUCK: InspectedObject = {
  ...vehicle('3', 'The truck', []),
  values: [
    { text: '6', isChanged: false },
    { text: '0 km/h', isChanged: false },
    { text: '1 of 3', isChanged: true },
  ],
};
const VEHICLES = [CAR, MOTORCYCLE, TRUCK];

/**
 * jsdom lays nothing out, so each test says how wide the columns are and how much room there is.
 * One table per object always fits.
 */
const size = { room: 300, columns: 420 };

/** Stands in for the browser's observer, which jsdom does not have. */
class FakeResizeObserver {
  static readonly active = new Set<FakeResizeObserver>();
  readonly #callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.#callback = callback;
  }

  observe() {
    FakeResizeObserver.active.add(this);
  }

  unobserve() {
    // Not used by the table.
  }

  disconnect() {
    FakeResizeObserver.active.delete(this);
  }

  /** Reports a change of size to every observer, as the browser does after a layout. */
  static report() {
    act(() => {
      for (const observer of FakeResizeObserver.active) {
        observer.#callback([], observer);
      }
    });
  }
}

/** Renders a table in English. `again` renders another one in its place. */
async function show(table: ReactElement) {
  const i18n = await createI18n();
  await activateLocale(i18n, 'en');
  const { rerender } = render(<I18nextProvider i18n={i18n}>{table}</I18nextProvider>);
  return {
    again: (next: ReactElement) => rerender(<I18nextProvider i18n={i18n}>{next}</I18nextProvider>),
  };
}

const inspector = (objects = VEHICLES, asCode = false) => (
  <StateTable
    caption={CAPTION}
    fields={FIELDS}
    objects={objects}
    emptyNote="No vehicle has been built yet."
    asCode={asCode}
  />
);

const region = () => screen.getByRole('region', { name: CAPTION });
const cellsOf = (table: HTMLElement) =>
  within(table)
    .getAllByRole('cell')
    .map((cell) => cell.textContent);

beforeEach(() => {
  size.room = 300;
  size.columns = 420;
  const layoutOf = (element: Element) => element.getAttribute('data-layout');
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    return layoutOf(this) ? size.room : 0;
  });
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    const layout = layoutOf(this);
    if (layout === 'columns') return Math.max(size.columns, size.room);
    return layout ? size.room : 0;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  FakeResizeObserver.active.clear();
});

describe('StateTable', () => {
  it('puts the objects side by side while their columns fit', async () => {
    size.room = 640;
    await show(inspector());
    const table = within(region()).getByRole('table', { name: CAPTION });
    expect(
      within(table)
        .getAllByRole('columnheader')
        .map((header) => header.textContent),
    ).toEqual(['Attribute', 'The car', 'The motorcycle', 'The truck']);
    // The columns could still be too wide for a moment, and only a focusable area can be scrolled.
    expect(region()).toHaveAttribute('tabindex', '0');
  });

  it('gives every object a table of its own when the columns do not fit', async () => {
    await show(inspector());
    const tables = within(region()).getAllByRole('table');
    expect(tables).toHaveLength(3);
    for (const [index, { name }] of VEHICLES.entries()) {
      expect(tables[index]).toHaveAccessibleName(name);
      expect(
        within(tables[index]!)
          .getAllByRole('rowheader')
          .map((header) => header.textContent),
      ).toEqual(FIELDS);
    }
    expect(cellsOf(tables[0]!)).toEqual(['4', '10 km/h', 'No cargo bed']);
    // A field that the object does not have is said in words, not given as a value.
    expect(within(tables[0]!).getByText('No cargo bed').tagName).toBe('SPAN');
    expect(cellsOf(tables[2]!)).toEqual(['6', '0 km/h', '1 of 3 (changed)']);
    // Nothing has to be scrolled, so the area is no stop for the keyboard.
    expect(region()).not.toHaveAttribute('tabindex');
  });

  describe('with the space that a browser puts after each value', () => {
    beforeEach(() => {
      const computeStyle = window.getComputedStyle.bind(window);
      vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
        const style = computeStyle(element, pseudo);
        Object.defineProperty(style, 'paddingInlineEnd', { value: '12px' });
        return style;
      });
    });

    it('keeps the columns when no more than that space is cut off', async () => {
      size.columns = size.room + 12;
      await show(inspector());
      expect(within(region()).getByRole('table')).toHaveAccessibleName(CAPTION);
    });

    it('gives up the columns when a value would be cut off', async () => {
      size.columns = size.room + 14;
      await show(inspector());
      expect(within(region()).getAllByRole('table')).toHaveLength(3);
    });
  });

  it('shows the identity and the code of every object in its own table', async () => {
    await show(inspector(VEHICLES, true));
    const [car] = within(region()).getAllByRole('table');
    expect(within(car!).getAllByRole('rowheader')[0]).toHaveTextContent('Identity');
    expect(cellsOf(car!)).toEqual(['object #1', '4', '10 km/h', 'No cargo bed']);
    expect(within(car!).getByText('Wheels')).toHaveAttribute('dir', 'ltr');
  });

  it('lets one object that is too wide wrap its values, without an area around it', async () => {
    await show(inspector([vehicle('1', 'The car', ['4'])]));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'The car' });
    // A value that the object does not give is an empty cell.
    expect(cellsOf(table)).toEqual(['4', '', '']);
  });

  it('tries the columns again once there is room, and gives up on them when the room shrinks', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    await show(inspector());
    expect(within(region()).getAllByRole('table')).toHaveLength(3);

    size.room = 500;
    FakeResizeObserver.report();
    expect(within(region()).getByRole('table')).toHaveAccessibleName(CAPTION);

    size.room = 360;
    FakeResizeObserver.report();
    expect(within(region()).getAllByRole('table')).toHaveLength(3);

    // Less room than the columns needed is still too little.
    size.room = 400;
    FakeResizeObserver.report();
    expect(within(region()).getAllByRole('table')).toHaveLength(3);
  });

  it('keeps fitting columns when the room changes a little', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    size.room = 500;
    await show(inspector());
    size.room = 480;
    FakeResizeObserver.report();
    expect(within(region()).getByRole('table')).toHaveAccessibleName(CAPTION);
  });

  it('tries the columns again when another object or view changes what they hold', async () => {
    const { again } = await show(inspector());
    expect(within(region()).getAllByRole('table')).toHaveLength(3);
    size.columns = 280;
    again(inspector([CAR, MOTORCYCLE]));
    expect(within(region()).getByRole('table')).toHaveAccessibleName(CAPTION);
  });

  it('says so while there is no object', async () => {
    await show(inspector([]));
    expect(screen.getByText('No vehicle has been built yet.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
