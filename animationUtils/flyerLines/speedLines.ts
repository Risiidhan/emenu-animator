import type { Frame } from "../../types/animationPlayer";

/** The look and timing of the field. */
const SPEED_FIELD = {
  lines: 40,
  /** How long one pass takes, while the coin climbs (down) and falls (up). */
  down: { minMs: 240, maxMs: 440 },
  up: { minMs: 220, maxMs: 400 },
  /** Where a line fades in and out over its pass. */
  fadeTimes: [0, 0.08, 0.8, 1],
} as const;

/** Which of the four neutral greys a line is drawn in. */
type SpeedLineTone = 1 | 2 | 3 | 4;

/** One speed line: tapered, rushing down the screen on a loop. */
export type SpeedLine = {
  /** From the start edge, in px. */
  x: number;
  width: number;
  height: number;
  opacity: number;
  tone: SpeedLineTone;
  /** How long one pass of the screen takes at a rate of 1x. */
  durationMs: number;
  /** How far into its first pass it starts, 0 to 1, so the field is already in flight. */
  phase: number;
};

/** Which way the lines rush: down while the coin climbs, up while it falls. */
export type SpeedLineDirection = "down" | "up";

const WIDTH_PX = [1.5, 5] as const;
/** What differs between the lines rushing down and the ones rushing up. */
const LOOK = {
  down: { height: [120, 320], opacity: [0.45, 0.9] },
  up: { height: [130, 340], opacity: [0.45, 0.85] },
} as const;
/** The share of lines that keep to the sides; the rest cross the middle. */
const SIDES_SHARE = 0.82;
const LEFT_SIDE_PCT = [1, 32] as const;
const RIGHT_SIDE_PCT = [68, 99] as const;
const MIDDLE_PCT = [34, 66] as const;
/** Lines in the middle are shorter and fainter. */
const MIDDLE_HEIGHT = 0.6;
const MIDDLE_OPACITY = 0.45;

const between = (random: () => number, [low, high]: readonly number[]) =>
  low + random() * (high - low);

const toTone = (
  roll: number,
  direction: SpeedLineDirection,
): SpeedLineTone => {
  // The lines rushing up are the lighter greys only, split evenly.
  if (direction === "up") return roll < 0.5 ? 3 : 1;
  return roll < 0.35 ? 1 : roll < 0.7 ? 2 : roll < 0.88 ? 3 : 4;
};

/**
 * The speed lines for a screen `width` px wide. `random` gives numbers from
 * 0 up to, not including, 1, so the field can be repeated in a test.
 */
export const toSpeedLines = (
  random: () => number,
  width: number,
  direction: SpeedLineDirection = "down",
): SpeedLine[] => {
  const { lines, down, up } = SPEED_FIELD;
  const { minMs, maxMs } = direction === "up" ? up : down;

  return Array.from({ length: lines }, () => {
    const leftSide = random() < 0.5;
    const inMiddle = random() >= SIDES_SHARE;
    const pct = between(
      random,
      inMiddle ? MIDDLE_PCT : leftSide ? LEFT_SIDE_PCT : RIGHT_SIDE_PCT,
    );
    const lineWidth = between(random, WIDTH_PX);
    const height =
      between(random, LOOK[direction].height) *
      (inMiddle ? MIDDLE_HEIGHT : 1);
    const opacity =
      between(random, LOOK[direction].opacity) *
      (inMiddle ? MIDDLE_OPACITY : 1);
    const tone = toTone(random(), direction);
    const durationMs = between(random, [minMs, maxMs]);
    return {
      x: (pct / 100) * width,
      width: lineWidth,
      height,
      opacity,
      tone,
      durationMs,
      phase: random(),
    };
  });
};

/**
 * One line's pass down (or, rushing up, up) a screen `screenHeight` px tall as one animation: it
 * starts just above the top, squashed, and ends below the bottom at full
 * length; it fades in at the start and out at the end. Opacity has frames
 * of its own, so the line's place is worked out between the first and the
 * last.
 */
export const toSpeedLineFrames = (
  { height, opacity }: Pick<SpeedLine, "height" | "opacity">,
  screenHeight: number,
  direction: SpeedLineDirection = "down",
): Frame[] => {
  const [start, fadedIn, fadingOut, end] =
    SPEED_FIELD.fadeTimes;
  const [from, to] =
    direction === "up"
      ? [screenHeight, -height]
      : [-height, screenHeight];
  return [
    {
      transform: `translateY(${from}px) scaleY(0.6)`,
      opacity: 0,
      offset: start,
    },
    { opacity, offset: fadedIn },
    { opacity, offset: fadingOut },
    {
      transform: `translateY(${to}px) scaleY(1)`,
      opacity: 0,
      offset: end,
    },
  ];
};
