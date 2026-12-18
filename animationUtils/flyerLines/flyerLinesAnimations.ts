import type {
  AnimationPlayer,
  Controls,
} from "../../types/animationPlayer";
import { FlyerLineDirection } from "../../types/flyerLines";
import { createBrowserPlayer } from "../animationPlayer";
import {
  toSpeedLineFrames,
  toSpeedLines,
  type SpeedLineDirection,
  type SpeedLine,
} from "./speedLines";

/** The four neutral greys a line is drawn in, by tone, as Tailwind classes. */
const TONES = {
  1: "bg-text-placeholder",
  2: "bg-border-input",
  3: "bg-border-default",
  4: "bg-text-faint",
} as const;

/** A heavy head on top and a needle tail below when rushing down; the other way up. */
const SHAPES = {
  down: "polygon(0 0, 100% 0, 50% 100%)",
  up: "polygon(50% 0, 100% 100%, 0 100%)",
} as const;

/** One speed line as an element, out of sight until its animation runs. */
export const createSpeedLineElement = (
  { x, width, height, tone }: SpeedLine,
  direction: SpeedLineDirection,
): HTMLElement => {
  const line = document.createElement("i");
  line.className = TONES[tone];
  Object.assign(line.style, {
    position: "absolute",
    top: "0",
    insetInlineStart: `${x}px`,
    width: `${width}px`,
    height: `${height}px`,
    clipPath: SHAPES[direction],
    willChange: "transform",
    opacity: "0",
  });
  return line;
};

/** A layer of speed lines in a field, and the animation of each line. */
type SpeedLines = {
  layer: HTMLElement;
  controls: Controls[];
};

/** Puts the lines in a layer of the field, each already in flight, at `rate`. */
export const addSpeedLines = ({
  player,
  field,
  random,
  direction,
  rate,
}: {
  player: AnimationPlayer;
  field: HTMLElement;
  random: () => number;
  direction: SpeedLineDirection;
  rate: number;
}): SpeedLines => {
  const { clientWidth: width, clientHeight: height } = field;
  const layer = document.createElement("div");
  Object.assign(layer.style, { position: "absolute", inset: "0" });
  field.appendChild(layer);
  const controls: Controls[] = [];

  toSpeedLines(random, width, direction).forEach((spec) => {
    const element = createSpeedLineElement(spec, direction);
    layer.appendChild(element);
    // One animation moves and fades the line.
    const line = player.playFrames(
      element,
      toSpeedLineFrames(spec, height, direction),
      { durationMs: spec.durationMs, loop: "restart" },
    );
    line.time = player.seconds(spec.durationMs) * spec.phase;
    line.speed = rate;
    controls.push(line);
  });
  return { layer, controls };
};

/** Every duration, delay and rate of the lines, in ms at 1x. */
const FLYER_LINES = {
  /** The lines start just before the coin's launch (which waits 60 ms) begins. */
  startAfterMs: 20,
  /** The lines fade out this long when they end. */
  outMs: 160,
  /** The lines' rate: steady, and as fast as the coin shoots up at the launch. */
  steadyRate: 1,
  launchRate: 3.2,
  /** The launch's rate slows to steady over this long. */
  slowMs: 1380,
  /** On failure: the lines rushing down go, then new ones rush up. */
  failure: {
    downEndsAfterMs: 120,
    upStartsAfterMs: 840,
    upEndsAfterMs: 600,
  },
} as const;

/** The lines the previous direction let go of, by field, for the next to take on. */
const released = new WeakMap<HTMLElement, SpeedLines>();

const removeLines = ({ layer, controls }: SpeedLines) => {
  controls.forEach((line) => line.cancel());
  layer.remove();
};

/** Removes the lines let go of in `field`; the field is gone or has no lines to carry on. */
export const clearFlyerLines = (field: HTMLElement) => {
  const lines = released.get(field);
  if (lines) removeLines(lines);
  released.delete(field);
};

const setRate = (lines: SpeedLines, rate: number) =>
  lines.controls.forEach((controls) => (controls.speed = rate));

/** Slows the lines from `fromRate` to steady over `ms`: quick at first, then easing off. */
const slowToSteady = (
  player: AnimationPlayer,
  lines: SpeedLines,
  fromRate: number,
  ms: number,
) => {
  const { steadyRate } = FLYER_LINES;
  if (fromRate <= steadyRate) return;
  player.clock({
    ms,
    onUpdate: (elapsedMs) =>
      setRate(
        lines,
        steadyRate +
          (fromRate - steadyRate) * (1 - (elapsedMs / ms) ** 2),
      ),
    onComplete: () => setRate(lines, steadyRate),
  });
};

/** Fades the lines out `afterMs` from now, then removes them. */
const endLines = (
  player: AnimationPlayer,
  lines: SpeedLines,
  afterMs: number,
) =>
  player
    .play(
      lines.layer,
      { opacity: [1, 0] },
      { durationMs: FLYER_LINES.outMs, delayMs: afterMs },
    )
    .finished.then(() => {
      if (!player.stopped) removeLines(lines);
    });

/** Runs `begin` after `ms`, on the player's clock. */
const after = (player: AnimationPlayer, ms: number, begin: () => void) =>
  ms > 0 ? player.clock({ ms, onComplete: begin }) : begin();

/**
 * Lines rushing down while the coin climbs: they start fast with the launch
 * and slow to steady. Runs until stopped, when they are let go for the
 * next direction to carry on.
 */
const playClimbing = (
  player: AnimationPlayer,
  field: HTMLElement,
  made: SpeedLines[],
) => {
  const { startAfterMs, launchRate, slowMs } = FLYER_LINES;
  clearFlyerLines(field);
  after(player, startAfterMs, () => {
    const lines = addSpeedLines({
      player,
      field,
      random: Math.random,
      direction: "down",
      rate: launchRate,
    });
    made.push(lines);
    slowToSteady(player, lines, launchRate, slowMs);
  });
};

/**
 * Lines for a falling coin: the ones rushing down carry on, slow and go;
 * as the coin falls new ones turn and rush up, then go too.
 */
const playFalling = (
  player: AnimationPlayer,
  field: HTMLElement,
  made: SpeedLines[],
) => {
  const { steadyRate, outMs, failure } = FLYER_LINES;
  const taken = released.get(field);
  released.delete(field);
  taken?.controls.forEach((controls) => player.adopt(controls));
  const down =
    taken ??
    addSpeedLines({
      player,
      field,
      random: Math.random,
      direction: "down",
      rate: steadyRate,
    });
  made.push(down);
  slowToSteady(
    player,
    down,
    down.controls[0]?.speed ?? steadyRate,
    failure.downEndsAfterMs + outMs,
  );
  endLines(player, down, failure.downEndsAfterMs);

  after(player, failure.upStartsAfterMs, () => {
    const up = addSpeedLines({
      player,
      field,
      random: Math.random,
      direction: "up",
      rate: steadyRate,
    });
    made.push(up);
    endLines(player, up, failure.upEndsAfterMs);
  });
};

/**
 * Plays the speed lines of `direction` in `field` and returns what stops
 * them. Lines rushing down are let go on a stop, running, so a change of
 * direction carries them on without a break; `clearFlyerLines` removes them
 * when the field goes.
 */
export const playFlyerLines = (
  field: HTMLElement,
  direction: FlyerLineDirection,
) => {
  const player = createBrowserPlayer();
  const made: SpeedLines[] = [];
  const climbing = direction === FlyerLineDirection.UP_DOWN;
  if (climbing) playClimbing(player, field, made);
  else playFalling(player, field, made);

  return () => {
    if (climbing && made[0]) {
      made[0].controls.forEach((controls) => player.release(controls));
      released.set(field, made[0]);
    } else {
      made.forEach((lines) => lines.layer.remove());
    }
    player.stop();
  };
};
