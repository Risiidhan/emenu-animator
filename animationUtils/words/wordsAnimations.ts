import type { Variants } from "motion/react";

import { AnimationType } from "../../types/animator";
import type { AnimationPlayer } from "../../types/animationPlayer";
import { createBrowserPlayer } from "../animationPlayer";

/** Things rising in: the words, the amount. */
const RISE = [0.3, 0.7, 0.2, 1] as const;

/** Every duration and delay of the words, in ms at 1x. */
const WORDS = {
  /** The processing words rise in this long after the coin's launch begins. */
  processing: { delayMs: 668, riseMs: 380, distancePx: 10 },
  /** The old words go: out of sight, and, for the success, lifted a little. */
  leave: { ms: 200, ease: "easeIn", successLiftPx: -8 },
  /** "Payment successful" rises once the tick has landed (740 ms), a beat later; the amount follows. */
  paid: { delayMs: 1460, riseMs: 420, amountDelayMs: 160, distancePx: 14 },
  /** The failure's words, and its button, rise once the cross has landed (1580 ms), a beat later. */
  failure: { delayMs: 2100, riseMs: 380, distancePx: 12 },
} as const;

type Rise = { distancePx: number; delayMs: number; riseMs: number };

/** The element rising in from `distancePx` below, held clear by its first frame until its turn. */
const rise = (player: AnimationPlayer, element: Element, { distancePx, delayMs, riseMs }: Rise) =>
  player.playFrames(
    element,
    [
      { opacity: 0, transform: `translateY(${distancePx}px)` },
      { opacity: 1, transform: "none" },
    ],
    { durationMs: riseMs, delayMs, ease: RISE, settle: true },
  );

/**
 * Plays the motion of one layer of words and returns what stops it. A layer
 * of `type` rises in as its stage begins; a layer that `leavingTo` another
 * stage fades out instead.
 */
export const playWordsLayer = (layer: HTMLElement, type: AnimationType, leavingTo?: AnimationType) => {
  const player = createBrowserPlayer();
  const { processing, leave, paid, failure } = WORDS;
  if (leavingTo) {
    const lift = leavingTo === AnimationType.PAYMENT_SUCCESS ? leave.successLiftPx : 0;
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
  } else if (type === AnimationType.PAYMENT_FAILURE) {
    rise(player, layer, failure);
  } else {
    const heading = layer.querySelector('[data-part="paidHeading"]');
    const amount = layer.querySelector('[data-part="paidAmount"]');
    if (heading) rise(player, heading, paid);
    if (amount) rise(player, amount, { ...paid, delayMs: paid.delayMs + paid.amountDelayMs });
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
