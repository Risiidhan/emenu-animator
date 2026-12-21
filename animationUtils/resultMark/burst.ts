import type { AnimationPlayer, Frame } from "../../types/animationPlayer";

/** The burst round the tick, in ms at 1x. */
const BURST = {
  /** Piece `i` starts `i` times this later. */
  staggerMs: 10,
  baseMs: 720,
  /** Pieces take `baseMs` plus 0 to 3 times this. */
  stepMs: 90,
  times: [0, 0.2, 0.6, 1],
  /** The pieces fly out. */
  ease: [0.15, 0.7, 0.3, 1],
} as const;

type Point = { x: number; y: number };

/** One piece of the burst round the tick, drawn in a 40-unit box. */
type BurstPiece = {
  shape: "line" | "dot";
  /** A dot's radius. */
  radius: number;
  /** Which of the four colours: coin gold, success green, coin amber, success border. */
  tone: 0 | 1 | 2 | 3;
  /** How far round the circle it flies, and so how it is turned. */
  degrees: number;
  /** Where it starts, a little way out, then a short way on, then where it ends. */
  from: Point;
  middle: Point;
  to: Point;
  durationMs: number;
  delayMs: number;
};

const PIECES = 16;
const START_RADIUS = 15;
const MIDDLE_SHARE = 0.45;
/** Alternate pieces are turned a little off the even spacing. */
const TURN = { odd: 0.12, even: -0.08 };
const TONES = [0, 1, 2, 3] as const;

const two = (value: number) => Math.round(value * 100) / 100;

/**
 * The burst's sixteen pieces: evenly round the tick, with every other one
 * turned a little off, every third a line and the rest dots, flying
 * different distances over different times. The same pieces every time, as
 * in the design.
 */
export const toBurstPieces = (): BurstPiece[] => {
  const { baseMs, stepMs, staggerMs } = BURST;

  return Array.from({ length: PIECES }, (_, index) => {
    const angle =
      (index / PIECES) * Math.PI * 2 +
      (index % 2 === 1 ? TURN.odd : TURN.even);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const distance = 10 + (index % 4) * 5;
    const at = (reach: number): Point => ({
      x: two(cos * reach),
      y: two(sin * reach),
    });
    return {
      shape: index % 3 === 0 ? "line" : "dot",
      radius: two(0.7 + (index % 3) * 0.3),
      tone: TONES[index % 4],
      degrees: two((angle * 180) / Math.PI),
      from: at(START_RADIUS),
      middle: at(START_RADIUS + distance * MIDDLE_SHARE),
      to: at(START_RADIUS + distance),
      durationMs: baseMs + (index % 4) * stepMs,
      delayMs: index * staggerMs,
    };
  });
};

const SVG = "http://www.w3.org/2000/svg";

/** Coin gold, success green, coin amber, success border, as Tailwind classes. */
const LINE_TONES = [
  "stroke-warning-bg-high",
  "stroke-success-bg",
  "stroke-warning-400",
  "stroke-success-border",
] as const;
const DOT_TONES = [
  "fill-warning-bg-high",
  "fill-success-bg",
  "fill-warning-400",
  "fill-success-border",
] as const;

/** The middle of the tick's 40-unit box. */
const MIDDLE = 20;
const LINE = { from: 19, to: 22.4, width: 1.2 };

/** One burst piece as an SVG element at the tick's middle, out of sight until it flies. */
export const createBurstPieceElement = ({
  shape,
  radius,
  tone,
}: Pick<BurstPiece, "shape" | "radius" | "tone">): SVGElement => {
  const piece =
    shape === "line"
      ? document.createElementNS(SVG, "line")
      : document.createElementNS(SVG, "circle");
  if (shape === "line") {
    piece.setAttribute("x1", String(LINE.from));
    piece.setAttribute("y1", String(MIDDLE));
    piece.setAttribute("x2", String(LINE.to));
    piece.setAttribute("y2", String(MIDDLE));
    piece.setAttribute("class", LINE_TONES[tone]);
    piece.setAttribute("stroke-width", String(LINE.width));
    piece.setAttribute("stroke-linecap", "round");
  } else {
    piece.setAttribute("cx", String(MIDDLE));
    piece.setAttribute("cy", String(MIDDLE));
    piece.setAttribute("r", String(radius));
    piece.setAttribute("class", DOT_TONES[tone]);
    // The tick's svg strokes in its own colour; a dot is only filled.
    piece.setAttribute("stroke", "none");
  }
  Object.assign(piece.style, {
    opacity: "0",
    transformBox: "fill-box",
    transformOrigin: "center",
  });
  return piece;
};

const at = (
  { x, y }: { x: number; y: number },
  degrees: number,
  scale: number,
) => `translate(${x}px, ${y}px) rotate(${degrees}deg) scale(${scale})`;

/** One piece's flight: it flies out, grows, holds, then fades smaller. */
const toFlightFrames = ({
  degrees,
  from,
  middle,
  to,
}: BurstPiece): Frame[] => {
  const [start, grown, held, end] = BURST.times;
  return [
    { opacity: 0, transform: at(from, degrees, 0.5), offset: start },
    { opacity: 1, transform: at(middle, degrees, 1), offset: grown },
    { opacity: 1, offset: held },
    { opacity: 0, transform: at(to, degrees, 0.6), offset: end },
  ];
};

/**
 * The burst round the tick: sixteen pieces, each its own element put in
 * `group`, flying out one after another from `startMs`. Each is removed as
 * it lands; `stop` removes any that are left.
 */
export const playBurst = (
  player: AnimationPlayer,
  group: SVGGElement,
  startMs: number,
) => {
  const elements = toBurstPieces().map((piece) => {
    const element = createBurstPieceElement(piece);
    group.appendChild(element);
    player
      .playFrames(element, toFlightFrames(piece), {
        durationMs: piece.durationMs,
        delayMs: startMs + piece.delayMs,
        runEase: BURST.ease,
      })
      .finished.then(() => {
        if (!player.stopped) element.remove();
      });
    return element;
  });
  return { stop: () => elements.forEach((element) => element.remove()) };
};
