import type { AnimationPlayer, Ease } from "../../types/animationPlayer";

/**
 * The easings of the design's study; the DLS has no motion curves for it.
 * The beziers are the design's own; the names are CSS's keywords, which the
 * design's script also uses.
 */
export const COIN_EASE = {
  /** The coin shoots up and slows into the middle. */
  launch: [0.08, 0.8, 0.25, 1],
  /** From the overshoot back to rest. */
  catch: [0.35, 0, 0.25, 1],
  /** Things settling in. */
  out: [0.3, 0.7, 0.2, 1],
  /** The spin slowing as the coin is caught. */
  spin: [0.15, 0.7, 0.3, 1],
  /** The glint sweeping over the face. */
  glint: [0.45, 0, 0.3, 1],
  /** CSS `ease-out`: the launch's squash and the shadow growing in. */
  settle: "easeOut",
  /** CSS `ease-in-out`: what swings back and forth, and the quiver. */
  swing: "easeInOut",
  /** No easing: what runs at a steady pace. */
  steady: "linear",
} as const satisfies Record<string, Ease>;

/** Every duration, delay and easing of the waiting motion, in ms at 1x. */
export const COIN_MOTION = {
  /** The launch: its delay, and how long it takes from there. */
  launch: {
    delayMs: 60,
    durationMs: 980,
    spinMs: 820,
    /** Where in the launch the coin tops its overshoot; the squash's steps; the streaks fade; the shadow grows. */
    liftTimes: [0, 0.58, 1],
    squashTimes: [0, 0.35, 0.56, 0.68, 0.84, 1],
    streaksTimes: [0, 0.4, 0.62, 1],
    shadowTimes: [0, 0.5, 1],
  },
  /** The processing words rise in this long after the launch begins. */
  wordsRise: { delayMs: 668, durationMs: 380 },
  /** The hard climb, which starts when the launch ends. */
  climb: {
    shakeMs: 1800,
    wobbleMs: 760,
    squashMs: 320,
    streaksInMs: 260,
    airInMs: 300,
    shadowPulseMs: 180,
    airMs: 1400,
    airDelaysMs: [0, 460, 920],
    /** Where an air line fades in and out over its drift. */
    airTimes: [0, 0.25, 1],
    glintMs: 3400,
    /**
     * The first sweep is 1.6 s after the screen mounts, as in the design,
     * and the climb starts at 1.04 s: 560 ms into it.
     */
    glintDelayMs: 560,
    /** The glint sweeps for the first 32% of its loop, then waits. */
    glintTimes: [0, 0.32, 1],
  },
  /** The streaks under the coin quiver: the first period, then each step. */
  quiver: { baseMs: 90, stepMs: 30 },
} as const;

/**
 * The easings of the endings, from the design's study; the DLS has no
 * motion curves for them. The beziers are the design's own.
 */
export const COIN_ENDING_EASE = {
  /** The coin accelerates off the top. */
  away: [0.6, 0, 0.9, 0.35],
  /** The coin falls. */
  gravity: [0.5, 0, 0.95, 0.45],
  /** Things leaving, and the coin sinking. */
  leave: "easeIn",
  /** The flight as a whole slows toward the top. */
  fade: "easeOut",
  /** The wobble and the fall's tilt. */
  swing: "easeInOut",
} as const satisfies Record<string, Ease>;

/** Every duration, delay and keyframe time of the paid ending, in ms at 1x. */
export const PAID_MOTION = {
  /** The coin dips, then flies off the top with three turns. */
  flight: {
    dipMs: 180,
    goMs: 560,
    /** The squash's third step comes this share of the way from the dip to the end. */
    squashShare: 0.3,
  },
  /** The waiting parts that go as the coin flies. */
  leaving: {
    /** The short air lines go. */
    airMs: 150,
    streaksInMs: 120,
    shadowMs: 300,
    /** The shadow starts going this long after the dip begins. */
    shadowDelayMs: 90,
  },
} as const;

/** Every duration, delay and keyframe time of the failure, in ms at 1x. */
export const FAIL_MOTION = {
  /** The coin wobbles and sinks, catches itself, then falls and greys. */
  wobbleMs: 680,
  fallMs: 640,
  /** The waiting parts that go as it starts. */
  leavingMs: 200,
  /** The shadow ends this share of the fall before the end. */
  shadowEarlyShare: 0.4,
  /**
   * Where the wobble's steps fall, as shares of the wobble: the tilt's
   * swings, the coin's sinking and catching itself, and where it is
   * greyest on the way (and the streaks above it start to show, a tenth of
   * the run after the wobble ends).
   */
  wobbleShares: {
    tilt: [0, 0.25, 0.5, 0.75, 1],
    lift: [0, 0.35, 0.6, 1],
    greyed: 0.7,
  },
  streaksUpAfter: 0.1,
} as const;

/**
 * The streaks under the coin quiver on their own beat, each a little
 * different, until stopped. Returns `stop`, which ends them, for the
 * moment the coin is gone and they are out of sight.
 */
export const quiverStreaks = (
  player: AnimationPlayer,
  streaks: Element,
) => {
  const { baseMs, stepMs } = COIN_MOTION.quiver;
  const quivers = Array.from(streaks.children).map((streak, index) =>
    player.play(
      streak,
      { transform: ["scaleY(0.65)", "scaleY(1.08)"] },
      {
        durationMs: baseMs + (index % 3) * stepMs,
        ease: COIN_EASE.swing,
        loop: "reverse",
      },
    ),
  );
  return { stop: () => quivers.forEach((quiver) => quiver.cancel()) };
};

const FRAMES = 36;
const LIFT_PX = 5;
const JITTER = { x: 1.8, y: 1.6, degrees: 2.4 };

/** A number between `-limit` and `limit` from a random source in 0 to 1. */
const jitter = (random: () => number, limit: number) =>
  (random() * 2 - 1) * limit;

/** Two decimals, with no minus sign on a zero. */
const fixed = (value: number) =>
  (Math.round(value * 100) / 100 + 0).toFixed(2);

/**
 * The hard climb's shake as `transform` keyframes: a slow 5 px lift with a
 * fast random jitter on top, ending where it starts so the loop is seamless.
 */
export const toShakeFrames = (random: () => number): string[] =>
  Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const ends = frame === 0 || frame === FRAMES;
    const lift = -LIFT_PX * Math.sin((frame / FRAMES) * Math.PI * 2);
    const y = lift + (ends ? 0 : jitter(random, JITTER.y));
    const x = ends ? 0 : jitter(random, JITTER.x);
    const degrees = ends ? 0 : jitter(random, JITTER.degrees);
    return `translate(${fixed(x)}px, ${fixed(y)}px) rotate(${fixed(degrees)}deg)`;
  });

/** Half the coin's thickness in px: its faces sit this far from the middle. */
export const COIN_HALF_DEPTH = 6;

const EDGE_SLICES = 13;

/**
 * Where each of the coin's edge slices sits on the depth axis, in px from
 * the coin's middle, from just behind the front face to just in front of
 * the back one, evenly spaced.
 */
export const COIN_EDGE_OFFSETS: readonly number[] = Array.from(
  { length: EDGE_SLICES },
  (_, slice) =>
    Number(
      ((slice - (EDGE_SLICES - 1) / 2) * 0.15 * COIN_HALF_DEPTH).toFixed(
        1,
      ),
    ),
);

const PART_NAMES = [
  "lift",
  "squash",
  "bob",
  "tilt",
  "wobble",
  "spin",
  "shadow",
  "streaks",
  "streaksUp",
  "air",
  "glint",
] as const;

/** The coin's own layers, and the screen it is on, which sets how far it travels. */
export type CoinParts = Record<(typeof PART_NAMES)[number], Element> & {
  screen: Element;
};

/** The coin's layers found by their `data-part` in its box; null when one is missing. */
export const readCoinParts = (box: HTMLElement): CoinParts | null => {
  const screen = box.closest("[data-animation-screen]");
  if (!screen) return null;
  const parts: Record<string, Element> = { screen };
  for (const name of PART_NAMES) {
    const element = box.querySelector(`[data-part="${name}"]`);
    if (!element) return null;
    parts[name] = element;
  }
  return parts as CoinParts;
};
