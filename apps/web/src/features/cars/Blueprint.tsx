import type { CarField } from '@objectverse/simulation-engine';
import { useTranslation } from 'react-i18next';
import styles from './Blueprint.module.scss';
import { CarLines } from './CarLines.tsx';
import { ENGINE_DETAIL, GROUND_Y, WHEEL } from './carGeometry.ts';

type LabelKey = 'color' | 'engine' | 'speed' | 'fuel';

interface Callout {
  readonly label: LabelKey;
  /** The part of the car that the line points to. */
  readonly target: readonly [x: number, y: number];
  readonly text: readonly [x: number, y: number];
}

interface Sheet {
  readonly viewBox: string;
  readonly fontSize: number;
  readonly callouts: readonly Callout[];
  readonly engineDetail?: readonly [x: number, y: number];
}

/** `wide` has room for the enlarged engine. `narrow` uses larger type for small containers. */
const SHEETS: Readonly<Record<'wide' | 'narrow', Sheet>> = {
  wide: {
    viewBox: '-30 -44 640 282',
    fontSize: 14.5,
    callouts: [
      { label: 'color', target: [232, 120], text: [196, -14] },
      { label: 'fuel', target: [84, 109], text: [30, 40] },
      { label: 'speed', target: [WHEEL.frontX, WHEEL.y], text: [436, 222] },
    ],
    engineDetail: [534, 62],
  },
  narrow: {
    viewBox: '-14 -52 508 292',
    fontSize: 19,
    callouts: [
      { label: 'color', target: [232, 120], text: [176, -20] },
      { label: 'fuel', target: [84, 109], text: [28, 34] },
      { label: 'engine', target: [362, 103], text: [374, -8] },
      { label: 'speed', target: [WHEEL.frontX, WHEEL.y], text: [436, 226] },
    ],
  },
};

interface BlueprintProps {
  readonly layout: 'wide' | 'narrow';
  /** Writes a name as in the source code. Without it, the labels are everyday words. */
  readonly codeName?: ((field: CarField) => string) | undefined;
  readonly isDrawing?: boolean;
}

/** The class, drawn. It names four attributes and, deliberately, gives none of them a value. */
export function Blueprint({ layout, codeName, isDrawing = false }: BlueprintProps) {
  const { t } = useTranslation();
  const sheet = SHEETS[layout];
  const nameOf = (label: LabelKey): string => {
    if (codeName) return codeName(label === 'engine' ? 'engineOn' : label);
    return t(`blueprint.fields.${label}`);
  };

  return (
    <svg
      viewBox={sheet.viewBox}
      className={styles.blueprint}
      role="img"
      aria-label={t('blueprint.picture')}
      data-draw={isDrawing}
      data-code={codeName ? true : undefined}
      style={{ fontSize: sheet.fontSize }}
    >
      <path className={styles.ground} d={`M4 ${GROUND_Y}H476`} />
      <CarLines />
      <Wheelbase />
      {sheet.engineDetail && (
        <EngineDetail
          at={sheet.engineDetail}
          label={nameOf('engine')}
          title={t('blueprint.detail')}
        />
      )}
      <g className={styles.labels}>
        {sheet.callouts.map(({ label, target, text }) => {
          const isAbove = text[1] < target[1];
          return (
            <g key={label}>
              <path
                className={styles.leader}
                d={`M${target[0]} ${target[1]}L${text[0]} ${text[1] + (isAbove ? 7 : -sheet.fontSize)}`}
              />
              <circle cx={target[0]} cy={target[1]} r="2.6" />
              <text x={text[0]} y={text[1]}>
                {nameOf(label)}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function Wheelbase() {
  const y = GROUND_Y + 32;
  const { rearX, frontX } = WHEEL;
  return (
    <g className={styles.dimension}>
      <path
        d={`M${rearX} ${y - 16}V${y + 7}M${frontX} ${y - 16}V${y + 7}M${rearX} ${y}H${frontX}`}
      />
      <path
        d={`M${rearX} ${y}l8 -2.500v5zM${frontX} ${y}l-8 -2.500v5z`}
        fill="currentColor"
        stroke="none"
      />
    </g>
  );
}

interface EngineDetailProps {
  readonly at: readonly [x: number, y: number];
  readonly label: string;
  readonly title: string;
}

/** "Detail A": engineers enlarge a part beside the drawing when it is too small to read. */
function EngineDetail({ at: [x, y], label, title }: EngineDetailProps) {
  const { anchor, radius, plugs, ...parts } = ENGINE_DETAIL;
  return (
    <g className={styles.detail}>
      <path
        className={styles.detailLeader}
        d={`M${anchor.x} ${anchor.y}L${x - radius * 0.96} ${y + radius * 0.28}`}
      />
      <circle cx={anchor.x} cy={anchor.y} r="5" />
      <g transform={`translate(${x} ${y})`}>
        <circle r={radius} strokeWidth="1.500" />
        {Object.entries(parts).map(([name, path]) => (
          <path key={name} d={path} />
        ))}
        <path d={plugs} strokeWidth="2.6" />
        <text className={styles.detailTitle} y={-radius - 10}>
          {title}
        </text>
        <text y={radius + 20}>{label}</text>
      </g>
    </g>
  );
}
