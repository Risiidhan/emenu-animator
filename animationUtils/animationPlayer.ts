import { animate } from "motion/react";

import { toCssEase, toMotionEase } from "./easing";
import type {
  Animate,
  AnimationPlayer,
  Controls,
  Ease,
  Frame,
  PlayFramesOptions,
  Visibility,
} from "../types/animationPlayer";

/** An element with an inline style, which is all the player writes to. */
type Styled = Element & {
  style: {
    setProperty: (name: string, value: string) => void;
    removeProperty: (name: string) => void;
  };
};

const isStyled = (element: Element): element is Styled =>
  "style" in element;

const ignore = () => undefined;

/** A native animation as the same controls Motion gives. */
const toControls = (
  animation: Animation,
  finished: Promise<unknown>,
): Controls => ({
  get time() {
    return Number(animation.currentTime ?? 0) / 1000;
  },
  set time(seconds: number) {
    animation.currentTime = seconds * 1000;
  },
  get speed() {
    return animation.playbackRate;
  },
  set speed(rate: number) {
    animation.updatePlaybackRate(rate);
  },
  pause: () => animation.pause(),
  play: () => animation.play(),
  cancel: () => animation.cancel(),
  finished,
});

/**
 * One native animation for all the properties of `frames`, eased between
 * each pair of frames as Motion does, not over the whole run. Its
 * `finished` settles, never rejects, once the last frame is in the
 * element's own style when `settle` asks for it.
 */
const startNativeAnimation = (
  element: Element,
  frames: Frame[],
  options: PlayFramesOptions,
  timeScale: number,
): Controls => {
  const easing = toCssEase(options.ease ?? "linear");
  const eased = frames.map(({ ease, ...frame }, index) =>
    index < frames.length - 1
      ? { ...frame, easing: ease ? toCssEase(ease) : easing }
      : frame,
  );
  const animation = element.animate(eased, {
    duration: options.durationMs * timeScale,
    delay: (options.delayMs ?? 0) * timeScale,
    easing: toCssEase(options.runEase ?? "linear"),
    fill: "both",
    iterations: options.loop ? Infinity : 1,
    direction: options.loop === "reverse" ? "alternate" : "normal",
  });
  const last = frames.at(-1) ?? {};
  // Settled before anything that waits on `finished` runs, and the moment
  // the animation ends, with no frame between.
  const finished = animation.finished.then(() => {
    if (!options.settle) return;
    if (isStyled(element)) {
      if (last.opacity !== undefined)
        element.style.setProperty("opacity", String(last.opacity));
      if (last.transform !== undefined)
        element.style.setProperty("transform", last.transform);
      if (last.filter !== undefined)
        element.style.setProperty("filter", last.filter);
      if (last.strokeDashoffset !== undefined)
        element.style.setProperty(
          "stroke-dashoffset",
          String(last.strokeDashoffset),
        );
    }
    animation.cancel();
  }, ignore);
  return toControls(animation, finished);
};

/**
 * Transforms placed at their times, as frames. `eases` gives, by index, the
 * easing of the stretch that starts at that frame, for the stretches the
 * design eases on its own.
 */
export const toTransformFrames = (
  transforms: readonly string[],
  times: readonly number[],
  eases: Partial<Record<number, Ease>> = {},
): Frame[] =>
  transforms.map((transform, index) => ({
    transform,
    offset: times[index],
    ...(eases[index] && { ease: eases[index] }),
  }));

export const createAnimationPlayer = ({
  animate,
  timeScale,
  visibility,
}: {
  animate: Animate;
  timeScale: number;
  visibility: Visibility;
}): AnimationPlayer => {
  /** What has not ended yet; an ended one must never be played again. */
  const running = new Set<Controls>();
  /** What the hidden page paused. */
  const held = new Set<Controls>();
  const touched = new Map<Styled, Set<string>>();
  const seconds = (ms: number) => (ms * timeScale) / 1000;
  let stopped = false;

  const hold = (controls: Controls) => {
    controls.pause();
    held.add(controls);
  };

  const track = (controls: Controls): Controls => {
    running.add(controls);
    const ended = () => {
      running.delete(controls);
      held.delete(controls);
    };
    controls.finished.then(ended, ended);
    if (!visibility.isVisible()) hold(controls);
    return controls;
  };

  const remember = (element: Element, properties: string[]) => {
    if (!isStyled(element)) return;
    touched.set(
      element,
      new Set([...(touched.get(element) ?? []), ...properties]),
    );
  };

  const unwatch = visibility.watch(() => {
    if (stopped) return;
    if (!visibility.isVisible()) {
      running.forEach((controls) => {
        if (!held.has(controls)) hold(controls);
      });
      return;
    }
    const paused = [...held];
    held.clear();
    paused.forEach((controls) => controls.play());
  });

  return {
    seconds,
    timeScale,
    get stopped() {
      return stopped;
    },
    play: (element, keyframes, options) => {
      const controls = animate(element as HTMLElement, keyframes, {
        duration: seconds(options.durationMs),
        delay: seconds(options.delayMs ?? 0),
        ease: toMotionEase(options.ease ?? "linear"),
        times: options.times && [...options.times],
        ...(options.loop && {
          repeat: Infinity,
          repeatType: options.loop === "reverse" ? "reverse" : "loop",
        }),
      });
      remember(element, Object.keys(keyframes));
      return track(controls);
    },
    playFrames: (element, frames, options) => {
      remember(element, [
        "opacity",
        "transform",
        "stroke-dashoffset",
        "filter",
      ]);
      return track(
        startNativeAnimation(element, frames, options, timeScale),
      );
    },
    clock: ({ ms, onUpdate, onComplete }) => {
      // Motion keeps calling `onUpdate` while a timer is paused, with the
      // same value; only a new value is the clock moving.
      let lastValue = -1;
      return track(
        animate(0, 1, {
          duration: seconds(ms),
          ease: "linear",
          onUpdate: (value) => {
            if (value === lastValue) return;
            lastValue = value;
            onUpdate?.(value * ms);
          },
          onComplete,
        }),
      );
    },
    release: (controls) => {
      running.delete(controls);
      // What this player paused for a hidden page runs again, for whoever takes it on.
      if (held.delete(controls)) controls.play();
    },
    adopt: track,
    stop: () => {
      stopped = true;
      unwatch();
      held.clear();
      [...running].forEach((controls) => controls.cancel());
      running.clear();
      touched.forEach((properties, element) =>
        properties.forEach((property) =>
          element.style.removeProperty(property),
        ),
      );
      touched.clear();
    },
  };
};

const visibility: Visibility = {
  isVisible: () => !document.hidden,
  watch: (listener) => {
    document.addEventListener("visibilitychange", listener);
    return () =>
      document.removeEventListener("visibilitychange", listener);
  },
};

/** A player on Motion's `animate`, at 1x, that holds still while the page is hidden. */
export const createBrowserPlayer = (): AnimationPlayer =>
  createAnimationPlayer({ animate, timeScale: 1, visibility });
