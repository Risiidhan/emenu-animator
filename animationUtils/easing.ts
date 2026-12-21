import type { Ease } from "../types/animationPlayer";

const toBezier = (ease: Ease) =>
  typeof ease === "string"
    ? ease
    : ([...ease] as [number, number, number, number]);

/** An easing, or one for each stretch between keyframes, as Motion takes it. */
export const toMotionEase = (ease: Ease | Ease[]) =>
  Array.isArray(ease) && typeof ease[0] !== "number"
    ? (ease as Ease[]).map(toBezier)
    : toBezier(ease as Ease);

const CSS_NAMES = {
  linear: "linear",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
} as const;

/** An easing as CSS writes it. */
export const toCssEase = (ease: Ease) =>
  typeof ease === "string"
    ? CSS_NAMES[ease]
    : `cubic-bezier(${ease.join(", ")})`;

/**
 * Cubic curves worked out by hand, as functions of progress, 0 to 1.
 */
export const easeInCubic = (progress: number) => progress ** 3;

export const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

export const easeInOutCubic = (progress: number) =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;

/** A number kept from 0 to 1. */
export const clampUnit = (value: number) =>
  Math.min(1, Math.max(0, value));

/**
 * How far through a run a time is, 0 to 1: the run began `fromMs` in and
 * lasts `durationMs`; `elapsedMs` is the time since the ending began.
 */
export const toProgress = (
  elapsedMs: number,
  { fromMs, durationMs }: { fromMs: number; durationMs: number },
) => clampUnit((elapsedMs - fromMs) / durationMs);

/** A cubic bezier curve, as CSS writes it, as a function of progress, 0 to 1. */
export const toBezierCurve = ([x1, y1, x2, y2]: readonly [
  number,
  number,
  number,
  number,
]) => {
  const at = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (x: number) => {
    let low = 0;
    let high = 1;
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2;
      if (at(middle, x1, x2) < x) low = middle;
      else high = middle;
    }
    return at((low + high) / 2, y1, y2);
  };
};
