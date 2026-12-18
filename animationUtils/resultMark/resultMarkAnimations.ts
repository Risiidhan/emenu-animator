import type { AnimationPlayer, Ease } from "../../types/animationPlayer";
import { MarkKind } from "../../types/resultMark";
import {
  createBrowserPlayer,
  toTransformFrames,
} from "../animationPlayer";
import { playBurst } from "./burst";

/** Every duration, delay and easing of the tick and the cross, in ms at 1x. */
const MARK_EASE = {
  /** The tick's disc pops past its size and settles. */
  spring: [0.34, 1.5, 0.5, 1],
  /** The cross's disc pops and settles. */
  rise: [0.3, 0.7, 0.2, 1],
  /** A mark drawing itself. */
  draw: [0.4, 0, 0.1, 1],
  /** The shock ring fades out as it spreads. */
  fade: "easeOut",
} as const satisfies Record<string, Ease>;

const TICK = {
  /** The tick lands once the coin has flown off and the green has filled the screen. */
  landAfterMs: 740,
  /** How far past its size the white disc pops, as a scale. */
  overshoot: 1.14,
  disc: { popMs: 520, popTimes: [0, 0.55, 1] },
  draw: { delayMs: 160, ms: 360 },
  shock: { delayMs: 120, durationMs: 820, scale: 3.2, opacity: 0.9 },
  /** The burst starts this long after the tick lands. */
  burstDelayMs: 120,
} as const;

const CROSS = {
  /** The cross, dash and exclamation land once the coin has fallen: its wobble, its fall, then a beat. */
  landAfterMs: 1580,
  overshoot: 1.06,
  disc: { popMs: 420, popTimes: [0, 0.6, 1] },
  draw: { delayMs: 140, ms: 320 },
  /** The mark's small shake, in px: out, back, out, back, rest. */
  shake: {
    px: [0, -5, 4, -2, 0],
    delayMs: 380,
    durationMs: 360,
    times: [0, 0.3, 0.55, 0.8, 1],
  },
} as const;

type MarkSpec = {
  /** When the mark lands, in ms after the ending begins. */
  landMs: number;
  /** How far past its size the disc pops, as a scale. */
  overshoot: number;
  pop: { ms: number; times: readonly number[]; ease: Ease };
  /** The stroke draws itself `delayMs` after the mark lands, over `ms`. */
  draw: { delayMs: number; ms: number };
};

/**
 * What the tick and the cross share as they land: the disc pops past its
 * size and settles, then the stroke draws itself. Each is held clear by its
 * first frame until its turn.
 */
const playMark = (
  player: AnimationPlayer,
  disc: Element,
  stroke: Element,
  { landMs, overshoot, pop, draw }: MarkSpec,
) => {
  player.playFrames(
    disc,
    toTransformFrames(
      ["scale(0)", `scale(${overshoot})`, "scale(1)"],
      pop.times,
    ),
    {
      durationMs: pop.ms,
      delayMs: landMs,
      runEase: pop.ease,
      settle: true,
    },
  );
  player.playFrames(
    stroke,
    [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
    {
      durationMs: draw.ms,
      delayMs: landMs + draw.delayMs,
      ease: MARK_EASE.draw,
      settle: true,
    },
  );
};

/**
 * The tick: its white disc pops, the tick draws itself, a shock ring spreads
 * and the burst flies out. Returns the stop that removes burst pieces still
 * in flight.
 */
const playTick = (
  player: AnimationPlayer,
  disc: Element,
  stroke: Element,
  shock: Element,
  burst: SVGGElement,
) => {
  const landMs = TICK.landAfterMs;
  playMark(player, disc, stroke, {
    landMs,
    overshoot: TICK.overshoot,
    pop: {
      ms: TICK.disc.popMs,
      times: TICK.disc.popTimes,
      ease: MARK_EASE.spring,
    },
    draw: TICK.draw,
  });
  // The ring shows from the moment the tick lands and grows once the burst
  // starts. Until it lands the first frames hold it clear; two frames at
  // one time make the step.
  const { delayMs, durationMs, scale, opacity } = TICK.shock;
  const total = landMs + delayMs + durationMs;
  const lands = landMs / total;
  const grows = (landMs + delayMs) / total;
  player.playFrames(
    shock,
    [
      { opacity: 0, transform: "scale(1)", offset: 0 },
      { opacity: 0, transform: "scale(1)", offset: lands },
      { opacity, transform: "scale(1)", offset: lands },
      {
        opacity,
        transform: "scale(1)",
        offset: grows,
        ease: MARK_EASE.fade,
      },
      { opacity: 0, transform: `scale(${scale})`, offset: 1 },
    ],
    { durationMs: total, settle: true },
  );
  return playBurst(player, burst, landMs + TICK.burstDelayMs);
};

/** The cross, dash or exclamation: its disc pops, the stroke draws itself, then the mark shakes a little. */
const playFailureMark = (
  player: AnimationPlayer,
  box: Element,
  disc: Element,
  stroke: Element,
) => {
  const landMs = CROSS.landAfterMs;
  const { shake } = CROSS;
  playMark(player, disc, stroke, {
    landMs,
    overshoot: CROSS.overshoot,
    pop: {
      ms: CROSS.disc.popMs,
      times: CROSS.disc.popTimes,
      ease: MARK_EASE.rise,
    },
    draw: CROSS.draw,
  });
  player.play(
    box,
    { transform: shake.px.map((px) => `translateX(${px}px)`) },
    {
      durationMs: shake.durationMs,
      delayMs: landMs + shake.delayMs,
      times: shake.times,
    },
  );
};

const part = (box: Element, name: string) =>
  box.querySelector(`[data-part="${name}"]`);

/**
 * Plays the tick, cross, dash or exclamation of `kind` on the mark in `box` as it lands, and
 * returns what stops it.
 */
export const playResultMark = (box: HTMLElement, kind: MarkKind) => {
  const disc = part(box, "markDisc");
  const stroke = part(box, "markStroke");
  if (!disc || !stroke) return () => undefined;
  const player = createBrowserPlayer();
  let stopBurst = () => {};
  if (kind !== MarkKind.TICK) {
    playFailureMark(player, box, disc, stroke);
  } else {
    const shock = part(box, "shock");
    const burst = part(box, "burst");
    if (shock && burst)
      stopBurst = playTick(
        player,
        disc,
        stroke,
        shock,
        burst as SVGGElement,
      ).stop;
  }
  return () => {
    stopBurst();
    player.stop();
  };
};
