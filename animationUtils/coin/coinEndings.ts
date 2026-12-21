import type { AnimationPlayer } from "../../types/animationPlayer";
import { toTransformFrames } from "../animationPlayer";
import {
  COIN_ENDING_EASE,
  FAIL_MOTION,
  PAID_MOTION,
  quiverStreaks,
  type CoinParts,
} from "./coinMotion";

/** How far past the screen's top edge the coin flies. */
const PAST_TOP_PX = 80;
/** How far the coin dips before it goes. */
const DIP_PX = 10;
/** The coin's squash as it climbs, where the flight picks it up. */
const CLIMB_SQUASH = "scale(0.95, 1.07)";
/** What the shadow has been pulsing at. */
const SHADOW_FROM = { opacity: 0.7, transform: "scale(0.84)" };
const STREAKS_CLIMB_OPACITY = 0.85;

/**
 * The paid ending's coin: the air lines go; the coin dips, then flies off the top with three
 * turns, squashing and stretching as it goes; its streaks come in at full
 * and its shadow goes.
 */
export const playPaidCoin = (
  player: AnimationPlayer,
  parts: CoinParts,
) => {
  const { screen, lift, squash, spin, shadow, streaks } = parts;
  const { dipMs, goMs, squashShare } = PAID_MOTION.flight;
  const leaving = PAID_MOTION.leaving;
  const totalMs = dipMs + goMs;
  const dipShare = dipMs / totalMs;
  // Read before anything moves.
  const awayPx =
    -(
      lift.getBoundingClientRect().bottom -
      screen.getBoundingClientRect().top
    ) - PAST_TOP_PX;

  player.play(
    parts.air,
    { opacity: [1, 0] },
    { durationMs: leaving.airMs },
  );
  const quiver = quiverStreaks(player, streaks);
  // The design eases the whole run of each of these, so each is one animation
  // for the run, with its own easing laid over it.
  player
    .playFrames(
      lift,
      toTransformFrames(
        [
          "translateY(0px)",
          `translateY(${DIP_PX}px)`,
          `translateY(${awayPx}px)`,
        ],
        [0, dipShare, 1],
        { 1: COIN_ENDING_EASE.away },
      ),
      {
        durationMs: totalMs,
        runEase: COIN_ENDING_EASE.fade,
        settle: true,
      },
    )
    // Once the coin is gone the quiver of its streaks stops.
    .finished.then(() => {
      if (!player.stopped) quiver.stop();
    });
  player.playFrames(
    squash,
    toTransformFrames(
      [
        CLIMB_SQUASH,
        "scale(1.1, 0.88)",
        "scale(0.92, 1.14)",
        "scale(0.8, 1.38)",
      ],
      [0, dipShare, dipShare + (1 - dipShare) * squashShare, 1],
    ),
    {
      durationMs: totalMs,
      runEase: COIN_ENDING_EASE.leave,
      settle: true,
    },
  );
  player.playFrames(
    spin,
    toTransformFrames(
      ["rotateY(0deg)", "rotateY(0deg)", "rotateY(1080deg)"],
      [0, dipShare, 1],
    ),
    {
      durationMs: totalMs,
      runEase: COIN_ENDING_EASE.leave,
      settle: true,
    },
  );
  // The streaks, which hang below the coin, come in at full as it goes and
  // must not show at the top edge once it is gone: one animation, so the
  // last frame is what is left, never a race with the flight's end.
  const streaksFull = (dipMs + leaving.streaksInMs) / totalMs;
  player.playFrames(
    streaks,
    [
      { opacity: STREAKS_CLIMB_OPACITY, offset: 0 },
      { opacity: STREAKS_CLIMB_OPACITY, offset: dipShare },
      { opacity: 1, offset: streaksFull },
      { opacity: 1, offset: 1 },
      { opacity: 0, offset: 1 },
    ],
    { durationMs: totalMs, settle: true },
  );
  player.playFrames(
    shadow,
    [SHADOW_FROM, { opacity: 0, transform: "scale(0.3)" }],
    {
      durationMs: leaving.shadowMs,
      delayMs: leaving.shadowDelayMs,
      ease: COIN_ENDING_EASE.leave,
      settle: true,
    },
  );
};

/** How far past the screen's bottom edge the coin falls. */
const PAST_BOTTOM_PX = 60;
/** The coin's colour, then its grey as it loses lift, then its greyest. */
const GREYING = [
  "grayscale(0) brightness(1)",
  "grayscale(1) brightness(0.95)",
  "grayscale(1) brightness(0.88)",
];

/**
 * The failed ending's coin: the air lines and the streaks go; the coin wobbles, sinks, catches itself once, then gives
 * up and falls turned neutral grey, tilting, its shadow fading; the streaks
 * above it come in as it falls.
 */
export const playFailCoin = (
  player: AnimationPlayer,
  parts: CoinParts,
) => {
  const { screen, lift, tilt, squash, bob, spin, shadow } = parts;
  const { wobbleMs, fallMs, leavingMs, wobbleShares } = FAIL_MOTION;
  const totalMs = wobbleMs + fallMs;
  const w = wobbleMs / totalMs;
  /** Times in the whole run, from shares of the wobble, then the run's end. */
  const inRun = (shares: readonly number[]) => [
    ...shares.map((share) => share * w),
    1,
  ];
  const { swing, gravity, leave } = COIN_ENDING_EASE;

  const coin = lift.getBoundingClientRect();
  const down =
    screen.getBoundingClientRect().bottom - coin.top + PAST_BOTTOM_PX;

  [parts.air, parts.streaks].forEach((part) =>
    player.play(part, { opacity: [1, 0] }, { durationMs: leavingMs }),
  );
  const quiver = quiverStreaks(player, parts.streaksUp);
  // As in the design, the whole run of each is eased, and the stretch from
  // the end of the wobble is eased again.
  player.playFrames(
    tilt,
    toTransformFrames(
      [
        "rotate(0deg)",
        "rotate(-9deg)",
        "rotate(7deg)",
        "rotate(-5deg)",
        "rotate(-4deg)",
        "rotate(64deg)",
      ],
      inRun(wobbleShares.tilt),
      { 4: COIN_ENDING_EASE.leave },
    ),
    { durationMs: totalMs, runEase: swing, settle: true },
  );
  player
    .playFrames(
      lift,
      toTransformFrames(
        [
          "translateY(0px)",
          "translateY(10px)",
          "translateY(2px)",
          "translateY(18px)",
          `translateY(${down}px)`,
        ],
        inRun(wobbleShares.lift),
        { 3: gravity },
      ),
      { durationMs: totalMs, runEase: swing, settle: true },
    )
    // Once the coin has fallen its streaks' quiver stops.
    .finished.then(() => {
      if (!player.stopped) quiver.stop();
    });
  player.playFrames(
    squash,
    toTransformFrames(
      ["scale(1, 1)", "scale(1, 1)", "scale(0.9, 1.16)"],
      [0, w, 1],
    ),
    { durationMs: totalMs, runEase: leave, settle: true },
  );
  player.play(
    bob,
    { filter: GREYING },
    { durationMs: totalMs, times: [0, w * wobbleShares.greyed, 1] },
  );
  player.playFrames(
    spin,
    toTransformFrames(
      ["rotateY(0deg)", "rotateY(0deg)", "rotateY(220deg)"],
      [0, w, 1],
    ),
    { durationMs: totalMs, runEase: leave, settle: true },
  );
  // The streaks above the coin come in as it falls, and go, out of sight at
  // the bottom edge, as it lands: one animation, so the last frame is what
  // is left, never a race with whatever else ends with the fall.
  player.playFrames(
    parts.streaksUp,
    [
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: w + FAIL_MOTION.streaksUpAfter },
      { opacity: 1, offset: 1 },
      { opacity: 0, offset: 1 },
    ],
    { durationMs: totalMs, settle: true },
  );
  player.playFrames(
    shadow,
    [
      { opacity: 1, transform: "scale(1)", offset: 0 },
      { opacity: 1, transform: "scale(1.1)", offset: w },
      { opacity: 0, transform: "scale(1.5)", offset: 1 },
    ],
    {
      durationMs: totalMs - fallMs * FAIL_MOTION.shadowEarlyShare,
      runEase: leave,
      settle: true,
    },
  );
};
