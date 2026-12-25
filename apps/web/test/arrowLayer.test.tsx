import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type Arrow, ArrowLayer } from '@/features/visualizer/ArrowLayer.tsx';

interface Place {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface Laid {
  readonly place: Place;
  /** The positioned element from whose padding edge the offsets count. */
  readonly parent: Element | null;
}

/** jsdom lays nothing out, so the test says where each element is laid out, and in what. */
function mockLayout(layoutOf: (element: HTMLElement) => Laid | undefined) {
  const read = (
    name: 'offsetLeft' | 'offsetTop' | 'offsetWidth' | 'offsetHeight',
    of: (place: Place) => number,
  ) =>
    vi.spyOn(HTMLElement.prototype, name, 'get').mockImplementation(function (this: HTMLElement) {
      const laid = layoutOf(this);
      return laid ? of(laid.place) : 0;
    });
  read('offsetLeft', ({ left }) => left);
  read('offsetTop', ({ top }) => top);
  read('offsetHeight', ({ height }) => height);
  vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return layoutOf(this)?.parent ?? null;
  });
  return read('offsetWidth', ({ width }) => width);
}

/**
 * Each part says by its `data-anchor` where it is laid out inside the picture, which is its offset
 * parent. While a part arrives, a transform moves it on the page by `shift` pixels, as `arrive`
 * moves a new jar, and its layout stays where it comes to rest.
 */
function renderIn(
  places: Readonly<Record<string, Place>>,
  arrows: readonly Arrow[],
  direction: 'ltr' | 'rtl' = 'ltr',
  shift: Readonly<Record<string, number>> = {},
) {
  const layout = mockLayout((element) => {
    const place = places[element.dataset.anchor ?? ''];
    return place && { place, parent: element.closest('[data-box]') };
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const anchor = this.dataset.anchor ?? '';
    const { left, top, width, height } = places[anchor] ?? { left: 0, top: 0, width: 0, height: 0 };
    return DOMRect.fromRect({ x: left, y: top + (shift[anchor] ?? 0), width, height });
  });
  const result = render(
    <div data-box="picture" style={{ direction }}>
      {Object.keys(places).map((anchor) => (
        <span key={anchor} data-anchor={anchor} />
      ))}
      <ArrowLayer arrows={arrows} />
    </div>,
  );
  return { ...result, layout };
}

const arrowsIn = (container: HTMLElement) =>
  [...container.querySelectorAll('g')].map((group) => ({
    line: group.querySelector('path')?.getAttribute('d'),
    head: group.querySelector('polygon')?.getAttribute('points'),
    isNew: group.hasAttribute('data-new'),
    beat: group.style.getPropertyValue('--arrow'),
  }));

const drawIn = (...args: Parameters<typeof renderIn>) => arrowsIn(renderIn(...args).container);

const arrow = (id: string, from: string, to: string): Arrow => ({ id, from, to, isNew: false });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// The heads are half a rem long, 8 pixels, and the curves bend out by 1.25 rem, 20 pixels.
describe('the arrows between names and objects', () => {
  it('cross the gap from the end of a name to the start of an object that stands beside it', () => {
    const drawn = drawIn(
      {
        today: { left: 0, top: 0, width: 100, height: 20 },
        jar: { left: 200, top: 0, width: 100, height: 40 },
      },
      [arrow('today', 'today', 'jar')],
    );
    expect(drawn).toEqual([
      {
        line: 'M 100 10 C 146 10, 146 20, 192 20',
        head: '200,20 192,15.2 192,24.8',
        isNew: false,
        beat: '',
      },
    ]);
  });

  it('cross the gap to the left when the language runs from right to left', () => {
    const drawn = drawIn(
      {
        today: { left: 300, top: 0, width: 100, height: 20 },
        jar: { left: 0, top: 0, width: 100, height: 40 },
      },
      [arrow('today', 'today', 'jar')],
      'rtl',
    );
    expect(drawn.map(({ line, head }) => ({ line, head }))).toEqual([
      { line: 'M 300 10 C 204 10, 204 20, 108 20', head: '100,20 108,15.2 108,24.8' },
    ]);
  });

  it('run along the end of the line to an object below, on the right or on the left', () => {
    const places = {
      today: { left: 0, top: 0, width: 200, height: 20 },
      jar: { left: 50, top: 100, width: 150, height: 40 },
    };
    const ltr = drawIn(places, [arrow('today', 'today', 'jar')]);
    expect(ltr.map(({ line, head }) => ({ line, head }))).toEqual([
      { line: 'M 200 10 C 220 10, 220 120, 208 120', head: '200,120 208,115.2 208,124.8' },
    ]);
    vi.restoreAllMocks();

    const rtl = drawIn(places, [arrow('today', 'today', 'jar')], 'rtl');
    expect(rtl.map(({ line, head }) => ({ line, head }))).toEqual([
      { line: 'M 0 10 C -20 10, -20 120, 42 120', head: '50,120 42,115.2 42,124.8' },
    ]);
  });

  it('end at different heights of one object, in the order in which they start', () => {
    const drawn = drawIn(
      {
        backup: { left: 0, top: 40, width: 100, height: 20 },
        today: { left: 0, top: 0, width: 100, height: 20 },
        jar: { left: 200, top: 0, width: 100, height: 90 },
      },
      [arrow('backup', 'backup', 'jar'), arrow('today', 'today', 'jar')],
    );
    // Today starts higher, so it ends a third of the way down and Backup two thirds.
    expect(drawn.map(({ head }) => head)).toEqual([
      '200,60 192,55.2 192,64.8',
      '200,30 192,25.2 192,34.8',
    ]);
  });

  it('point to where a part comes to rest, while it still arrives from above', () => {
    // A new jar arrives from half a rem above, and a new board from three quarters of a rem.
    const drawn = drawIn(
      {
        today: { left: 0, top: 0, width: 100, height: 20 },
        jar: { left: 200, top: 0, width: 100, height: 40 },
      },
      [arrow('today', 'today', 'jar')],
      'ltr',
      { today: -12, jar: -8 },
    );
    expect(drawn.map(({ line, head }) => ({ line, head }))).toEqual([
      { line: 'M 100 10 C 146 10, 146 20, 192 20', head: '200,20 192,15.2 192,24.8' },
    ]);
  });

  it('add up the offsets of a part inside another positioned part and its border', () => {
    // Today is laid out at 4, 6 inside a board at 10, 30 of the picture, whose border is 2 wide.
    const places = new Map<string, Place>([
      ['board', { left: 10, top: 30, width: 150, height: 60 }],
      ['today', { left: 4, top: 6, width: 100, height: 20 }],
      ['jar', { left: 200, top: 0, width: 100, height: 40 }],
    ]);
    mockLayout((element) => {
      const name = element.dataset.anchor ?? element.dataset.board;
      const place = name === undefined ? undefined : places.get(name);
      const parent =
        name === 'today' ? element.closest('[data-board]') : element.closest('[data-box]');
      return place && { place, parent };
    });
    vi.spyOn(Element.prototype, 'clientLeft', 'get').mockImplementation(function (this: Element) {
      return this.hasAttribute('data-board') ? 2 : 0;
    });
    vi.spyOn(Element.prototype, 'clientTop', 'get').mockImplementation(function (this: Element) {
      return this.hasAttribute('data-board') ? 2 : 0;
    });
    const { container } = render(
      <div data-box="picture">
        <div data-board="board">
          <span data-anchor="today" />
        </div>
        <span data-anchor="jar" />
        <ArrowLayer arrows={[arrow('today', 'today', 'jar')]} />
      </div>,
    );
    expect(arrowsIn(container).map(({ line, head }) => ({ line, head }))).toEqual([
      { line: 'M 116 48 C 154 48, 154 20, 192 20', head: '200,20 192,15.2 192,24.8' },
    ]);
  });

  it('leave out a part whose layout is not inside the picture', () => {
    // A part without a positioned parent inside the picture, such as one with `position: fixed`.
    const places: Record<string, Place> = {
      today: { left: 0, top: 0, width: 100, height: 20 },
      jar: { left: 200, top: 0, width: 100, height: 40 },
    };
    mockLayout((element) => {
      const name = element.dataset.anchor ?? '';
      const place = places[name];
      return place && { place, parent: name === 'jar' ? null : element.closest('[data-box]') };
    });
    const { container } = render(
      <div data-box="picture">
        <span data-anchor="today" />
        <span data-anchor="jar" />
        <ArrowLayer arrows={[arrow('today', 'today', 'jar')]} />
      </div>,
    );
    expect(arrowsIn(container)).toEqual([]);
  });

  it('leave out an arrow whose end is not on the page, and draw a new one from its beat', () => {
    const drawn = drawIn(
      {
        today: { left: 0, top: 0, width: 100, height: 20 },
        jar: { left: 200, top: 0, width: 100, height: 40 },
      },
      [
        { ...arrow('today', 'today', 'jar'), isNew: true, beat: 1 },
        arrow('backup', 'backup', 'jar'),
      ],
    );
    expect(drawn.map(({ isNew, beat }) => ({ isNew, beat }))).toEqual([{ isNew: true, beat: '1' }]);
  });
});

describe('the arrows when the picture changes', () => {
  /** jsdom has neither, so without them the layer would measure only once. */
  class FakeResizeObserver {
    static last: FakeResizeObserver | undefined;
    readonly watched: string[] = [];
    readonly measure: () => void;
    isWatching = true;
    constructor(measure: () => void) {
      this.measure = measure;
      FakeResizeObserver.last = this;
    }
    observe(element: HTMLElement) {
      this.watched.push(element.dataset.anchor ?? element.dataset.box ?? '');
    }
    disconnect() {
      this.isWatching = false;
    }
  }

  const places = (): Record<string, Place> => ({
    today: { left: 0, top: 0, width: 100, height: 20 },
    jar: { left: 200, top: 0, width: 100, height: 40 },
  });

  it('measure again when a part changes its size, and stop watching when the layer goes', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const parts = places();
    const { container, unmount } = renderIn(parts, [arrow('today', 'today', 'jar')]);
    const observer = FakeResizeObserver.last;
    expect(observer?.watched).toEqual(['picture', 'today', 'jar']);
    // Larger text makes the label wider, so its arrow starts further on.
    parts.today = { left: 0, top: 0, width: 150, height: 20 };
    act(() => observer?.measure());
    expect(arrowsIn(container)[0]?.line).toBe('M 150 10 C 171 10, 171 20, 192 20');
    unmount();
    expect(observer?.isWatching).toBe(false);
  });

  /** A web font that arrives when the test says so. */
  function fontsArriveLater() {
    let arrive: () => void = () => undefined;
    const ready = new Promise<void>((resolve) => {
      arrive = resolve;
    });
    Object.defineProperty(document, 'fonts', { value: { ready }, configurable: true });
    return async () => {
      await act(async () => {
        arrive();
        await ready;
      });
    };
  }

  afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
  });

  it('measure again when a web font arrives', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const arrive = fontsArriveLater();
    const parts = places();
    const { container } = renderIn(parts, [arrow('today', 'today', 'jar')]);
    // The font of the page is wider than the one that stood in for it.
    parts.today = { left: 0, top: 0, width: 150, height: 20 };
    await arrive();
    expect(arrowsIn(container)[0]?.line).toBe('M 150 10 C 171 10, 171 20, 192 20');
  });

  it('do not measure a layer that went before the web font arrived', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const arrive = fontsArriveLater();
    const { unmount, layout } = renderIn(places(), [arrow('today', 'today', 'jar')]);
    unmount();
    const measured = layout.mock.calls.length;
    await arrive();
    expect(layout.mock.calls).toHaveLength(measured);
  });
});
