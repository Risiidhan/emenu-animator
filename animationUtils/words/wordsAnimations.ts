import type { Variants } from "motion/react";

import type { AnimationPlayer } from "../../types/animationPlayer";
import { AnimationType } from "../../types/animator";
import { createBrowserPlayer } from "../animationPlayer";

/** Things rising in: the words, the amount. */
const RISE = [0.3, 0.7, 0.2, 1] as const;

/** Every duration and delay of the words, in ms at 1x. */
const WORDS = {
  processing: { delayMs: 668, riseMs: 380, distancePx: 10 },
  leave: { ms: 200, ease: "easeIn", successLiftPx: -8 },
  paid: {
    delayMs: 1460,
    riseMs: 420,
    amountDelayMs: 160,
    distancePx: 14,
  },
  failure: { delayMs: 2100, riseMs: 380, distancePx: 12 },

  chip: {
    afterPaidHeadingMs: 700,
    afterWordsMs: 160,
    riseMs: 320,
    distancePx: 10,
    fromScale: 0.96,
  },
} as const;

/** The stages that end like the failure: the coin drops and a mark lands. */
const FAILURE_LIKE: ReadonlySet<AnimationType> = new Set([
  AnimationType.PAYMENT_FAILURE,
  AnimationType.PAYMENT_TIMEOUT,
  AnimationType.PAYMENT_CANCELLED,
]);

type Rise = {
  distancePx: number;
  delayMs: number;
  riseMs: number;
  fromScale?: number;
};

const rise = (
  player: AnimationPlayer,
  element: Element,
  { distancePx, delayMs, riseMs, fromScale }: Rise,
) =>
  player.playFrames(
    element,
    [
      {
        opacity: 0,
        transform: `translateY(${distancePx}px)${fromScale === undefined ? "" : ` scale(${fromScale})`}`,
      },
      { opacity: 1, transform: "none" },
    ],
    { durationMs: riseMs, delayMs, ease: RISE, settle: true },
  );

/**
 * Plays the motion of one layer of words and returns what stops it. A layer
 * of `type` rises in as its stage begins; a layer that `leavingTo` another
 * stage fades out instead.
 */
export const playWordsLayer = (
  layer: HTMLElement,
  type: AnimationType,
  leavingTo?: AnimationType,
) => {
  const player = createBrowserPlayer();
  const { processing, leave, paid, failure, chip } = WORDS;
  const chipElement = layer.querySelector('[data-part="chip"]');
  const riseChip = (delayMs: number) => {
    if (chipElement)
      rise(player, chipElement, {
        distancePx: chip.distancePx,
        delayMs,
        riseMs: chip.riseMs,
        fromScale: chip.fromScale,
      });
  };
  if (leavingTo) {
    const lift =
      leavingTo === AnimationType.PAYMENT_SUCCESS
        ? leave.successLiftPx
        : 0;
    player.playFrames(
      layer,
      [
        { opacity: 1, transform: "translateY(0px)" },
        { opacity: 0, transform: `translateY(${lift}px)` },
      ],
      { durationMs: leave.ms, ease: leave.ease, settle: true },
    );
  } else if (type === AnimationType.PAYMENT_PROCESSING) {
    rise(player, layer, processing);
    riseChip(processing.delayMs + chip.afterWordsMs);
  } else if (FAILURE_LIKE.has(type)) {
    rise(player, layer, failure);
    riseChip(failure.delayMs + chip.afterWordsMs);
  } else {
    const heading = layer.querySelector('[data-part="paidHeading"]');
    const amount = layer.querySelector('[data-part="paidAmount"]');
    if (heading) rise(player, heading, paid);
    if (amount)
      rise(player, amount, {
        ...paid,
        delayMs: paid.delayMs + paid.amountDelayMs,
      });
    riseChip(paid.delayMs + chip.afterPaidHeadingMs);
  }
  return () => player.stop();
};

/** The failure's button rises with its words. */
export const actionAnimations: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: {
    opacity: 1,
    y: 0,
    transition: {
      delay: WORDS.failure.delayMs / 1000,
      duration: WORDS.failure.riseMs / 1000,
      ease: [...RISE],
    },
  },
};
