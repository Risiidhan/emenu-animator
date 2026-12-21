import { easeInCubic, easeInOutCubic, easeOutCubic } from "../easing";

type PathParams = {
  /** The screen's width in px. */
  width: number;
  /** The round top's centre, and the round bottom's, down the screen. */
  top: number;
  bottom: number;
  /** How far the swells on the sides have rolled, in radians. */
  swell: number;
  /** How far the bell has flared with distance, 0 to 1. */
  spread: number;
  /** How far it has filled the screen, 0 to 1. */
  fill: number;
  /** A plume's own size, and extra px of rim, for the larger plume behind. */
  grow: number;
  extra: number;
  /** How big the swells are. */
  waves: number;
};

const STEP_PX = 6;
const ARC_DEGREES = 15;
const MAX_WIDTH_SHARE = 1.3;
const FILL_SHARE = 0.9;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** The swells on one side: two slow sine waves, one for each side. */
const swell = (y: number, roll: number, right: boolean) =>
  0.5 +
  0.32 *
    Math.sin(y / 34 + roll * (right ? 0.9 : 0.75) + (right ? 1.7 : 0)) +
  0.18 * Math.sin(y / 83 - roll * 0.45 + (right ? 2.4 : 0.6));

/**
 * The soft plume as a `clip-path: path()`: a round top under the coin, a
 * bell that flares with distance, gentle rolling swells on its sides and a
 * round bottom. Worked out every frame, so the top follows the coin.
 */
export const toPlumePath = ({
  width,
  top,
  bottom,
  swell: roll,
  spread,
  fill,
  grow,
  extra,
  waves,
}: PathParams): string => {
  const middle = width / 2;
  const half = (y: number, right: boolean) => {
    const distance = Math.max(0, y - top);
    const core =
      (18 + Math.sqrt(distance) * (2 + 6 * spread)) * grow + extra;
    const filled = width * FILL_SHARE * fill;
    const wave =
      (3 + Math.min(14, distance * 0.05)) *
      (1 - fill * 0.6) *
      waves *
      swell(y, roll, right);
    return Math.min(width * MAX_WIDTH_SHARE, core + filled + wave);
  };

  const points: [number, number][] = [];
  const topRadius = half(top, true);
  const bottomRadius = half(bottom, true);
  for (let angle = 180; angle <= 360; angle += ARC_DEGREES)
    points.push([
      middle + Math.cos(radians(angle)) * topRadius,
      top + Math.sin(radians(angle)) * topRadius,
    ]);
  for (let y = top; y <= bottom; y += STEP_PX)
    points.push([middle + half(y, true), y]);
  for (let angle = 0; angle <= 180; angle += ARC_DEGREES)
    points.push([
      middle + Math.cos(radians(angle)) * bottomRadius,
      bottom + Math.sin(radians(angle)) * bottomRadius * 0.6,
    ]);
  for (let y = bottom; y >= top; y -= STEP_PX)
    points.push([middle - half(y, false), y]);

  return `path('M${points
    .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" L")} Z')`;
};

/** The plume goes no higher than this far above the screen. */
const TOP_LIMIT_PX = -260;
/** The plume's top sits this far under the coin's middle. */
const UNDER_COIN_PX = 10;
/** The plume's bottom starts this far under where the coin began, and runs this far past the screen's bottom. */
const BOTTOM_START_PX = 24;
const BOTTOM_PAST_PX = 140;
/** The rim behind the plume: a little higher, lower and larger, with bigger swells, rolling out of step. */
const RIM = {
  up: 6,
  down: 8,
  roll: 0.9,
  grow: 1.1,
  extra: 8,
  waves: 1.35,
};
const RIM_OPACITY = 0.75;

type FrameParams = {
  width: number;
  height: number;
  /** Where the coin's middle was when the plume began, and is now, down the screen. */
  coinStartY: number;
  coinY: number;
  /** How far through the plume's run, 0 to 1. */
  progress: number;
  /** How far the swells on the plume's sides have rolled, in radians. */
  swellRadians: number;
};

/** The plume, its rim behind it, and the rim's opacity, for one frame. */
export const toPlumeFrame = ({
  width,
  height,
  coinStartY,
  coinY,
  progress,
  swellRadians,
}: FrameParams) => {
  const spread = easeInOutCubic(progress);
  const reach = easeOutCubic(progress);
  const fill = easeInCubic(progress);
  const top =
    Math.max(TOP_LIMIT_PX, Math.min(coinStartY, coinY)) + UNDER_COIN_PX;
  const start = coinStartY + BOTTOM_START_PX;
  const bottom = start + (height + BOTTOM_PAST_PX - start) * reach;
  return {
    plume: toPlumePath({
      width,
      top,
      bottom,
      swell: swellRadians,
      spread,
      fill,
      grow: 1,
      extra: 0,
      waves: 1,
    }),
    rim: toPlumePath({
      width,
      top: top - RIM.up,
      bottom: bottom + RIM.down,
      swell: swellRadians + RIM.roll,
      spread,
      fill,
      grow: RIM.grow,
      extra: RIM.extra,
      waves: RIM.waves,
    }),
    rimOpacity: RIM_OPACITY * (1 - fill),
  };
};
