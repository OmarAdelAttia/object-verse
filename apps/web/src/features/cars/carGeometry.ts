/**
 * Side elevation of the ObjectVerse car, drawn for this project.
 *
 * The blueprint strokes these paths and a manufactured car fills them. Sharing one geometry is the
 * point of the lesson made visible: the object has exactly the structure its class describes.
 */
export const CAR_VIEWBOX = { width: 480, height: 200 } as const;
export const GROUND_Y = 176;

export const WHEEL = { radius: 33, rimRadius: 22.5, y: 143, rearX: 112, frontX: 366 } as const;

export const CAR_PATHS = {
  body: 'M48 155C40 154 35 147 34 136C33 121 36 108 44 99C48 94.500 54 92 62 89.500C94 72 130 52 170 44.500C206 38 242 40 270 50.500C294 59.500 315 76 333 92C367 94 405 100 429 111.500C443 118.500 451 127 452 137C453 148 448 155 438 155.500L405.100 156A41 41 0 1 0 326.900 156L151.100 156A41 41 0 1 0 72.900 156Z',
  glass:
    'M100 88.500C122 73 147 57.500 173 52.300C205 46.300 239 47.300 263 56.500C285 65 303 78.500 317 92.500C250 88.500 170 87 100 88.500Z',
  pillar: 'M203 46L213 46L219 92L207 91.500Z',
  door: 'M211 92L318 94C322.500 112 318.500 134 310 146C308 149 306 150.500 301.500 150.500L215 150.500C211 150.500 209 148.500 209 144.500Z',
  handle: 'M223 105.500H245A2.500 2.500 0 0 1 245 110.500H223A2.500 2.500 0 0 1 223 105.500Z',
  crease: 'M48 114C130 104.500 270 105 440 122',
  creaseShade:
    'M48 114C130 104.500 270 105 440 122L451 132C380 124 200 116 36 128C37 122 41 116 48 114Z',
  headlight: 'M409 105C421 108 435 114 444 122.500L431 125.500C419 122 411 115 409 105Z',
  taillight:
    'M38.500 106C41.500 100 46 95.500 53 93L66 95.500C64 104.500 56 110.500 35.500 115C36 111.500 37 109 38.500 106Z',
  intake: 'M429 139L451.800 136.500C452.500 146 449 152 441 152.500L424 152.500Z',
  sill: 'M151.100 156A41 41 0 0 0 152.500 149.500H325.500A41 41 0 0 0 326.900 156Z',
  mirror: 'M303 90C302 82.500 308 80 316 81.500C320 82.500 321 86 320.500 90.500L309 92.500Z',
  fin: 'M170 44.500C174 40 180 38 187 38.500L190 41.800Z',
  fuelFlap:
    'M78 101.500H90A3 3 0 0 1 93 104.500V113A3 3 0 0 1 90 116H78A3 3 0 0 1 75 113V104.500A3 3 0 0 1 78 101.500Z',
  exhaust: 'M37 155H62V160.500H37A2.500 2.750 0 0 1 37 155Z',
  wheelArches: 'M72.900 156A41 41 0 1 1 151.100 156ZM326.900 156A41 41 0 1 1 405.100 156Z',
  underbody: 'M60 154H430L420 163H74Z',
  seat: 'M226 91C224 80 225 70 230 62C234 57 243 58 243 65L240 72C246 80 247 86 248 91.500Z',
  rearSeat: 'M150 89C149 81 152 72 158 66C163 62 170 64 169 70L166 76C170 81 171 85 172 89Z',
  steeringWheel: 'M279 72L290 92',
  reflections:
    'M120 40L150 40L118 96L80 96ZM228 40L262 40L236 96L196 96ZM270 44L279 44L262 96L250 96Z',
} as const;

/** Hidden parts, dashed in the blueprint as hidden edges are in any technical drawing. */
export const HIDDEN_PATHS = {
  engine: 'M337 128V109H343V101H381L387 109V128',
  gearbox: 'M337 112L316 119V128',
  driveshaft: 'M316 125H262',
  tank: 'M74 122H146',
} as const;

/** "Detail A": the engine enlarged beside the car, drawn around its own origin. */
export const ENGINE_DETAIL = {
  radius: 50,
  anchor: { x: 362, y: 101 },
  block: 'M-31 -5H25V21H-31Z',
  head: 'M-31 -17H25V-5H-31Z',
  cover: 'M-27 -17V-21C-27 -24 -25 -26 -22 -26H16C19 -26 21 -24 21 -21V-17Z',
  plugs: 'M-20 -26V-33M-8 -26V-33M4 -26V-33M16 -26V-33',
  cylinders: 'M-25 -5V13H-16V-5M-12 -5V13H-3V-5M1 -5V13H10V-5M14 -5V13H21V-5',
  pistons: 'M-25 3H-16M-12 9H-3M1 9H10M14 3H21',
  sump: 'M-27 21H21L16 31H-22Z',
  bellhousing: 'M-31 -9L-41 -3V17L-31 21Z',
  crankPulley: 'M41 13A7.500 7.500 0 1 1 41 12.900Z',
  topPulley: 'M39 -11A5 5 0 1 1 39 -11.100Z',
  belt: 'M26.200 11L29.200 -12.500M40.800 11L38.800 -12.500',
} as const;

const SPOKE_COUNT = 5;

/** Twin-spoke alloy rim around the origin, so it can be rotated about its hub. */
export const SPOKE_ANGLES: readonly number[] = Array.from(
  { length: SPOKE_COUNT },
  (_unused, index) => (360 / SPOKE_COUNT) * index,
);
export const SPOKE_PATH =
  'M-4.800 -3.500L-6.800 -20.500A21.600 21.600 0 0 1 -1.700 -21.500L-0.900 -5Z';
export const SPOKE_PATH_MIRRORED =
  'M4.800 -3.500L6.800 -20.500A21.600 21.600 0 0 0 1.700 -21.500L0.900 -5Z';
