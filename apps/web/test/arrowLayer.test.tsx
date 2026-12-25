import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type Arrow, ArrowLayer } from '@/features/visualizer/ArrowLayer.tsx';

interface Place {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/**
 * jsdom lays nothing out, so each element says where it stands: the picture by `data-box`, the
 * parts by `data-anchor`. The picture starts at the top left corner of the page.
 */
function renderIn(
  places: Readonly<Record<string, Place>>,
  arrows: readonly Arrow[],
  direction: 'ltr' | 'rtl' = 'ltr',
) {
  const layout = vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      const place = places[this.dataset.anchor ?? ''] ??
        (this.dataset.box ? { left: 0, top: 0, width: 600, height: 400 } : undefined) ?? {
          left: 0,
          top: 0,
          width: 0,
          height: 0,
        };
      const { left, top, width, height } = place;
      return DOMRect.fromRect({ x: left, y: top, width, height });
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
