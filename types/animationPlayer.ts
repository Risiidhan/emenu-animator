import type { DOMKeyframesDefinition, animate } from "motion/react";

/** One easing: one of Motion's names, or a cubic bezier's four numbers. */
export type Ease =
  | "linear"
  | "easeIn"
  | "easeOut"
  | "easeInOut"
  | readonly [number, number, number, number];

/** Motion's `animate`, handed in so a sequence never imports the library. */
export type Animate = typeof animate;

/** Whether the page is on show, and a way to hear when that changes. */
export type Visibility = {
  isVisible: () => boolean;
  /** Calls `listener` on every change; returns the stop. */
  watch: (listener: () => void) => () => void;
};

/** What a running animation gives back, whoever started it. */
export type Controls = {
  /** Seconds into the animation. */
  time: number;
  /** The playback rate. */
  speed: number;
  pause: () => void;
  play: () => void;
  cancel: () => void;
  /** Settles when it ends or is cancelled; never rejects. */
  readonly finished: Promise<unknown>;
};

export type PlayOptions = {
  durationMs: number;
  delayMs?: number;
  /** One easing for the whole run, or one for each stretch between keyframes. */
  ease?: Ease | Ease[];
  /** Where each keyframe sits in the duration, 0 to 1. */
  times?: readonly number[];
  /** Run forever, going back and forth when `reverse`. */
  loop?: "restart" | "reverse";
};

export type PlayFramesOptions = Omit<PlayOptions, "ease" | "times"> & {
  /** One easing for each stretch between frames, as Motion's `ease` is. */
  ease?: Ease;
  /**
   * An easing for the whole run, as the design's own `easing` is: it bends
   * the time, then the frames and their stretches are worked out from it.
   * The stretches are straight unless `ease` or a frame's `ease` says so.
   */
  runEase?: Ease;
  /**
   * At the end, leave the last frame in the element's own style and cancel
   * the animation, as Motion does, so nothing is left running at rest.
   */
  settle?: boolean;
};

/**
 * Starts animations and stops them all at once. Only `transform`,
 * `opacity`, a stroke's dash offset and a `filter` are played; on stop each is cancelled and the inline style it
 * left on the element is cleared, so the element is back at rest.
 * `timeScale` makes every duration and delay that many times longer.
 *
 * While the page is hidden every running animation is paused, and played
 * again on return, so the animations keep the flow's clock, which also
 * stands still while the page is hidden.
 */
export type AnimationPlayer = {
  /** One Motion animation; one per property, as Motion makes them. */
  play: (
    element: Element,
    keyframes: DOMKeyframesDefinition,
    options: PlayOptions,
  ) => Controls;
  /** One animation for all the properties of the frames, as the design runs them. */
  playFrames: (
    element: Element,
    frames: Frame[],
    options: PlayFramesOptions,
  ) => Controls;
  /**
   * A timer that holds still while the page is hidden. Calls `onUpdate` on
   * every frame with how long it has run, in ms at 1x (the time scale left out).
   */
  clock: (options: {
    ms: number;
    onUpdate?: (elapsedMs: number) => void;
    onComplete?: () => void;
  }) => Controls;
  /**
   * Lets go of `controls`: they go on running when this player stops, for
   * another player to `adopt`, as the speed lines pass from the waiting
   * coin to its ending without a break.
   */
  release: (controls: Controls) => void;
  /** Takes on controls another player released, as if it had started them. */
  adopt: (controls: Controls) => Controls;
  /** The seconds a duration of `ms` takes at this player's time scale. */
  seconds: (ms: number) => number;
  readonly timeScale: number;
  stop: () => void;
  /** Stopped: nothing started later by a callback should go on. */
  readonly stopped: boolean;
};

/**
 * One keyframe of an animation that moves several properties at once. Only
 * `transform` and `opacity` are played, `strokeDashoffset` for a mark
 * drawing itself and `filter` for the coin going grey, as the design does; a property left out of a frame is
 * worked out between the frames that have it.
 */
export type Frame = {
  opacity?: number;
  transform?: string;
  /** How much of a stroke with a path length of 1 is hidden: 1 all, 0 none. */
  strokeDashoffset?: number;
  filter?: string;
  /** How the stretch that starts at this frame is eased, over the run's own `ease`. */
  ease?: Ease;
  /** Where the frame sits in the duration, 0 to 1. */
  offset?: number;
};
