import { createBrowserPlayer } from "../animationPlayer";
import { clampUnit, toBezierCurve, toProgress } from "../easing";
import { toPlumeFrame } from "./plumePath";

/** Every duration, delay and shape of the plume, in ms at 1x. */
const PLUME = {
  /**
   * The coin dips, then flies off the top. The plume follows the coin, so it
   * has the flight's own timing and easing: the dip, the flight, the curve
   * of the flight and of the whole run.
   */
  flight: {
    dipMs: 180,
    goMs: 560,
    dipPx: 10,
    away: [0.6, 0, 0.9, 0.35],
    run: [0, 0, 0.58, 1],
    /** The coin flies this far past the screen's top edge, its box half this tall. */
    pastTopPx: 80,
    halfCoinPx: 56,
  },
  /**
   * The soft plume turns the screen green. It starts a little before the
   * dip ends; the swells on its sides roll once in `swellMs`.
   */
  durationMs: 600,
  leadMs: 20,
  swellMs: 340,
} as const;

/** The plume with no clip at all: the whole screen, green. */
const UNCLIPPED = "none";

/** Where the coin is, in px down from where it began, `elapsedMs` into its flight. */
const toCoinOffset = (elapsedMs: number, startY: number) => {
  const { dipMs, goMs, dipPx, away, run, pastTopPx, halfCoinPx } =
    PLUME.flight;
  const totalMs = dipMs + goMs;
  const dipShare = dipMs / totalMs;
  const done = toBezierCurve(run)(clampUnit(elapsedMs / totalMs));
  if (done <= dipShare) return dipPx * (done / dipShare);
  const flown = toBezierCurve(away)((done - dipShare) / (1 - dipShare));
  return dipPx + (-(startY + halfCoinPx + pastTopPx) - dipPx) * flown;
};

/**
 * The soft plume turning the screen green: its top follows where the coin
 * is, so the path is worked out on every frame of its 0.6 s and not left to
 * a CSS animation. A slightly larger blurred rim sits behind it and fades
 * as the plume fills the screen. It starts a little before the dip ends and
 * leaves the screen fully green, the rim gone. Returns the stop that clears
 * what it wrote, which the player's own stop does not know of.
 */
export const playSuccessEffect = (root: HTMLElement) => {
  const plume = root.querySelector<HTMLElement>('[data-part="plume"]');
  const rim = root.querySelector<HTMLElement>('[data-part="rim"]');
  const screen = root.closest("[data-animation-screen]");
  const hero = root.parentElement;
  if (!plume || !rim || !screen || !hero) return () => undefined;

  const { dipMs } = PLUME.flight;
  const screenBox = screen.getBoundingClientRect();
  const heroBox = hero.getBoundingClientRect();
  const width = screen.clientWidth;
  const height = screen.clientHeight;
  // The coin's middle, down the screen, where the plume begins.
  const coinStartY = heroBox.top + heroBox.height / 2 - screenBox.top;
  const player = createBrowserPlayer();

  player.clock({
    ms: dipMs + PLUME.durationMs,
    onUpdate: (elapsedMs) => {
      if (elapsedMs < dipMs - PLUME.leadMs) return;
      const progress = toProgress(elapsedMs, {
        fromMs: dipMs,
        durationMs: PLUME.durationMs,
      });
      const frame = toPlumeFrame({
        width,
        height,
        coinStartY,
        coinY: coinStartY + toCoinOffset(elapsedMs, coinStartY),
        progress,
        swellRadians: (progress * PLUME.durationMs) / PLUME.swellMs,
      });
      plume.style.clipPath = frame.plume;
      rim.style.clipPath = frame.rim;
      rim.style.opacity = String(frame.rimOpacity);
    },
    onComplete: () => {
      plume.style.clipPath = UNCLIPPED;
      rim.style.opacity = "0";
    },
  });

  return () => {
    player.stop();
    plume.style.removeProperty("clip-path");
    rim.style.removeProperty("clip-path");
    rim.style.removeProperty("opacity");
  };
};
