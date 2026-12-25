import { useLayoutEffect, useRef, useState } from 'react';
import { atBeats } from './beats.ts';
import styles from './ArrowLayer.module.scss';

/** An arrow from one marked element of a picture to another, both inside the same container. */
export interface Arrow {
  /** Stable for as long as the arrow starts at the same element, such as the name it belongs to. */
  readonly id: string;
  /** The `data-anchor` of the element where the arrow starts, and of the one it points to. */
  readonly from: string;
  readonly to: string;
  /** Drawn from its start, beginning at `beat`. Every other arrow is there at once. */
  readonly isNew: boolean;
  readonly beat?: number;
}

interface DrawnArrow {
  readonly id: string;
  readonly line: string;
  readonly head: string;
  readonly isNew: boolean;
  readonly beat: number | undefined;
}

interface Drawing {
  readonly width: number;
  readonly height: number;
  readonly arrows: readonly DrawnArrow[];
}

const EMPTY: Drawing = { width: 0, height: 0, arrows: [] };

interface ArrowLayerProps {
  readonly arrows: readonly Arrow[];
  /**
   * Changes whenever the anchors may have moved without the container changing its size, for
   * example when the view or the language of the code changes the words beside them.
   */
  readonly revision?: string;
}

/**
 * Arrows between the parts of a picture, measured from the layout of the page. The layer
 * covers its parent, which has to be positioned, and connects elements inside it. The arrows follow
 * the layout in every language, direction and text size: side by side, an arrow crosses the gap
 * between the parts; one above the other, it runs along the end of the line. The words of the
 * picture say where each arrow points, so the layer is hidden from screen readers.
 */
export function ArrowLayer({ arrows, revision = '' }: ArrowLayerProps) {
  const [drawing, setDrawing] = useState<Drawing>(EMPTY);
  const layer = useRef<SVGSVGElement>(null);
  const request = JSON.stringify(arrows);

  // The layer finds its parent through its own element, whose ref is set before this effect runs.
  // The ref of the parent is not set yet at that time.
  useLayoutEffect(() => {
    const element = layer.current?.parentElement;
    if (!element) return undefined;
    const wanted = JSON.parse(request) as readonly Arrow[];
    const measure = () => setDrawing(draw(element, wanted));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const anchor of element.querySelectorAll('[data-anchor]')) observer.observe(anchor);
    // A web font that arrives later changes the width of the words. Not every test has fonts.
    let isCurrent = true;
    if ('fonts' in document) {
      void document.fonts.ready.then(() => {
        if (isCurrent) measure();
      });
    }
    return () => {
      isCurrent = false;
      observer.disconnect();
    };
  }, [request, revision]);

  return (
    <svg
      ref={layer}
      className={styles.layer}
      width={drawing.width}
      height={drawing.height}
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      aria-hidden="true"
      focusable="false"
    >
      {drawing.arrows.map((arrow) => (
        <g
          key={arrow.id}
          className={styles.arrow}
          data-new={arrow.isNew || undefined}
          style={atBeats({ arrow: arrow.isNew ? (arrow.beat ?? 0) : null })}
        >
          <path d={arrow.line} pathLength={1} className={styles.line} />
          <polygon points={arrow.head} className={styles.head} />
        </g>
      ))}
    </svg>
  );
}

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

function draw(element: HTMLElement, arrows: readonly Arrow[]): Drawing {
  const boxes = new Map<string, Box>();
  for (const anchor of element.querySelectorAll<HTMLElement>('[data-anchor]')) {
    const box = laidOut(anchor, element);
    if (box) boxes.set(anchor.dataset.anchor ?? '', box);
  }
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const isRtl = getComputedStyle(element).direction === 'rtl';
  const drawable = arrows.flatMap((arrow) => {
    const from = boxes.get(arrow.from);
    const to = boxes.get(arrow.to);
    return from && to ? [{ arrow, from, to }] : [];
  });

  // Arrows that point to the same element end at different heights of its edge, in the order in
  // which they start, so that none hides another.
  const ends = new Map<string, number>();
  for (const target of new Set(drawable.map(({ arrow }) => arrow.to))) {
    const incoming = drawable
      .filter(({ arrow }) => arrow.to === target)
      .sort((a, b) => middle(a.from) - middle(b.from));
    incoming.forEach(({ arrow, to }, index) => {
      ends.set(arrow.id, to.top + ((index + 1) * (to.bottom - to.top)) / (incoming.length + 1));
    });
  }

  return {
    width: element.clientWidth,
    height: element.clientHeight,
    arrows: drawable.map(({ arrow, from, to }) => {
      const { line, head } = connect(from, to, ends.get(arrow.id) ?? middle(to), rem, isRtl);
      return { id: arrow.id, line, head, isNew: arrow.isNew, beat: arrow.beat };
    }),
  };
}

const middle = (box: Box) => (box.top + box.bottom) / 2;

/**
 * Where an element is laid out inside the container, from the padding edge of the container, where
 * the layer starts. While a part arrives, a transform moves it, and the box on the page moves with
 * it, so an arrow measured then would keep pointing to where the part started. The offsets of the
 * layout leave every transform out, so each arrow points to where its part comes to rest. They are
 * whole pixels, which the arrows do not need to be finer than.
 */
function laidOut(anchor: HTMLElement, container: HTMLElement): Box | undefined {
  // Without a layout, as in a test without a browser, there is nothing to connect.
  if (anchor.offsetWidth === 0 && anchor.offsetHeight === 0) return undefined;
  let left = 0;
  let top = 0;
  for (let node = anchor; node !== container;) {
    left += node.offsetLeft;
    top += node.offsetTop;
    const parent = node.offsetParent;
    // The container is positioned, so it is reached unless the part is not inside it.
    if (!(parent instanceof HTMLElement)) return undefined;
    // An offset counts from the padding edge of the parent, inside its border.
    if (parent !== container) {
      left += parent.clientLeft;
      top += parent.clientTop;
    }
    node = parent;
  }
  return { left, top, right: left + anchor.offsetWidth, bottom: top + anchor.offsetHeight };
}

/** A curve from the edge of `from` to the edge of `to`, and the head of the arrow at its end. */
function connect(from: Box, to: Box, endY: number, rem: number, isRtl: boolean) {
  const length = 0.5 * rem;
  const startY = middle(from);
  const toTheRight = to.left >= from.right - 1;
  const toTheLeft = to.right <= from.left + 1;

  if (toTheRight || toTheLeft) {
    const direction = toTheRight ? 1 : -1;
    const startX = toTheRight ? from.right : from.left;
    const tipX = toTheRight ? to.left : to.right;
    const endX = tipX - direction * length;
    const bend = (endX - startX) / 2;
    return {
      line: `M ${n(startX)} ${n(startY)} C ${n(startX + bend)} ${n(startY)}, ${n(endX - bend)} ${n(endY)}, ${n(endX)} ${n(endY)}`,
      head: head(tipX, endY, -direction, length),
    };
  }

  // One above the other: out of the end of the line, along it, and back in to the target.
  const side = isRtl ? -1 : 1;
  const startX = isRtl ? from.left : from.right;
  const tipX = isRtl ? to.left : to.right;
  const outer = isRtl
    ? Math.min(from.left, to.left) - 1.25 * rem
    : Math.max(from.right, to.right) + 1.25 * rem;
  const endX = tipX + side * length;
  return {
    line: `M ${n(startX)} ${n(startY)} C ${n(outer)} ${n(startY)}, ${n(outer)} ${n(endY)}, ${n(endX)} ${n(endY)}`,
    head: head(tipX, endY, side, length),
  };
}

/** A triangle with its tip at (`x`, `y`), whose base lies on the side of `direction`. */
function head(x: number, y: number, direction: number, length: number): string {
  const base = x + direction * length;
  const half = length * 0.6;
  return `${n(x)},${n(y)} ${n(base)},${n(y - half)} ${n(base)},${n(y + half)}`;
}

const n = (value: number) => (Math.round(value * 10) / 10).toString();
