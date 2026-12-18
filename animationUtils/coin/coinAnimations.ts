import type { AnimationPlayer } from "../../types/animationPlayer";
import { CoinState } from "../../types/coin";
import { createBrowserPlayer } from "../animationPlayer";
import { playFailCoin, playPaidCoin } from "./coinEndings";
import {
  COIN_EASE,
  COIN_MOTION,
  quiverStreaks,
  readCoinParts,
  toShakeFrames,
  type CoinParts,
} from "./coinMotion";

/** How far below the screen the coin starts, and how far it overshoots. */
const OFFSCREEN_PX = 40;
const OVERSHOOT_PX = 34;

/**
 * The launch: the coin shoots up from below the screen, overshoots by 34 px
 * and is caught in the middle, spinning four turns and squashing and
 * stretching as it goes; its shadow grows under it. It ends with the coin
 * at rest in its slot. The coin is held below the screen by the first
 * frame of its rise, through its delay, so it needs no fade of its own.
 */
export const playLaunch = (
  player: AnimationPlayer,
  { screen, lift, squash, spin, shadow, streaks }: CoinParts,
) => {
  const { delayMs, durationMs, spinMs } = COIN_MOTION.launch;
  const { liftTimes, squashTimes, streaksTimes, shadowTimes } =
    COIN_MOTION.launch;
  const { launch, catch: caught, spin: spinEase } = COIN_EASE;
  // Read before anything moves: how far the coin's slot is above the
  // screen's bottom edge.
  const from =
    screen.getBoundingClientRect().bottom -
    lift.getBoundingClientRect().top +
    OFFSCREEN_PX;

  player.play(
    lift,
    {
      transform: [
        `translateY(${from}px)`,
        `translateY(-${OVERSHOOT_PX}px)`,
        "translateY(0px)",
      ],
    },
    { durationMs, delayMs, times: liftTimes, ease: [launch, caught] },
  );
  player.play(
    squash,
    {
      transform: [
        "scale(0.76, 1.4)",
        "scale(0.88, 1.16)",
        "scale(1, 1)",
        "scale(1.08, 0.9)",
        "scale(0.98, 1.02)",
        "scale(1, 1)",
      ],
    },
    { durationMs, delayMs, times: squashTimes, ease: COIN_EASE.settle },
  );
  player.play(
    spin,
    { transform: ["rotateY(0deg)", "rotateY(1440deg)"] },
    { durationMs: spinMs, delayMs, ease: spinEase },
  );
  player.play(
    streaks,
    { opacity: [1, 1, 0, 0] },
    { durationMs, delayMs, times: streaksTimes },
  );
  quiverStreaks(player, streaks);
  player.playFrames(
    shadow,
    [
      { opacity: 0, transform: "scale(0.3)", offset: shadowTimes[0] },
      { opacity: 0, transform: "scale(0.3)", offset: shadowTimes[1] },
      { opacity: 1, transform: "scale(1)", offset: shadowTimes[2] },
    ],
    { durationMs, delayMs, ease: COIN_EASE.settle, settle: true },
  );
};

/** One air line's drift: it fades in and out as it goes down. */
const airFrames = () => {
  const [start, faded, end] = COIN_MOTION.climb.airTimes;
  return [
    { transform: "translateY(-6px)", opacity: 0, offset: start },
    { opacity: 0.7, offset: faded },
    { transform: "translateY(46px)", opacity: 0, offset: end },
  ];
};

/**
 * The hard climb, while the payment is confirmed: the coin shakes in place
 * and wobbles, stretched upward; streaks and air lines rush past, the
 * shadow pulses and a glint sweeps its face. Loops until stopped.
 * `random` makes the shake's jitter.
 */
export const playClimb = (
  player: AnimationPlayer,
  { squash, bob, wobble, shadow, streaks, air, glint }: CoinParts,
  random: () => number,
) => {
  const { shakeMs, wobbleMs, squashMs, streaksInMs, airInMs } =
    COIN_MOTION.climb;

  player.play(
    bob,
    { transform: toShakeFrames(random) },
    { durationMs: shakeMs, ease: COIN_EASE.steady, loop: "restart" },
  );
  // Starts halfway through a swing, so the coin is turned square on at first.
  const wobbling = player.play(
    wobble,
    { transform: ["rotateY(-10deg)", "rotateY(10deg)"] },
    { durationMs: wobbleMs, ease: COIN_EASE.swing, loop: "reverse" },
  );
  wobbling.time = player.seconds(wobbleMs) / 2;
  player.play(
    squash,
    { transform: ["scale(1, 1)", "scale(0.95, 1.07)"] },
    { durationMs: squashMs, ease: COIN_EASE.out },
  );
  player.play(
    streaks,
    { opacity: [0, 0.85] },
    { durationMs: streaksInMs, ease: COIN_EASE.steady },
  );
  player.playFrames(
    shadow,
    [
      { opacity: 0.8, transform: "scale(0.9)" },
      { opacity: 0.55, transform: "scale(0.78)" },
    ],
    {
      durationMs: COIN_MOTION.climb.shadowPulseMs,
      ease: COIN_EASE.swing,
      loop: "reverse",
    },
  );
  player.play(
    air,
    { opacity: [0, 1] },
    { durationMs: airInMs, ease: COIN_EASE.steady },
  );
  Array.from(air.children).forEach((line, index) =>
    player.playFrames(line, airFrames(), {
      durationMs: COIN_MOTION.climb.airMs,
      delayMs: COIN_MOTION.climb.airDelaysMs[index] ?? 0,
      loop: "restart",
    }),
  );
  player.play(
    glint,
    {
      transform: [
        "translateX(0px)",
        "translateX(200px)",
        "translateX(200px)",
      ],
    },
    {
      durationMs: COIN_MOTION.climb.glintMs,
      delayMs: COIN_MOTION.climb.glintDelayMs,
      times: COIN_MOTION.climb.glintTimes,
      ease: [COIN_EASE.glint, COIN_EASE.steady],
      loop: "restart",
    },
  );
};

type Play = (player: AnimationPlayer, parts: CoinParts) => void;

/** What the coin does when it enters each state. */
const coinAnimations: Record<CoinState, Play | null> = {
  [CoinState.INITIALISE]: null,
  /** The coin shakes and wobbles in place while the payment is confirmed. */
  [CoinState.STABLE]: (player, parts) =>
    playClimb(player, parts, Math.random),
  /** The launch from below, then the climb as the launch ends. */
  [CoinState.RISING]: (player, parts) => {
    playLaunch(player, parts);
    const { delayMs, durationMs } = COIN_MOTION.launch;
    player.clock({
      ms: delayMs + durationMs,
      onComplete: () => playClimb(player, parts, Math.random),
    });
  },
  /** The coin dips and flies off the top. */
  [CoinState.FLY_OFF]: playPaidCoin,
  /** The coin loses colour, wobbles and falls. */
  [CoinState.DROPPING]: playFailCoin,
};

/**
 * Plays the coin's animation for `state` on the coin in `box` and returns
 * what stops it. A state change stops the old one first.
 */
export const playCoinState = (box: HTMLElement, state: CoinState) => {
  const play = coinAnimations[state];
  const parts = readCoinParts(box);
  if (!play || !parts) return () => undefined;
  const player = createBrowserPlayer();
  play(player, parts);
  return () => player.stop();
};
