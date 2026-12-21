import { useLayoutEffect, useRef } from "react";

import styles from "./ResultMark.module.css";
import { playResultMark } from "../../animationUtils/resultMark/resultMarkAnimations";
import { MarkKind } from "../../types/resultMark";

type Props = {
  kind: MarkKind;
};

/** Each mark's disc and ink, as classes. */
const COLOURS: Record<MarkKind, { disc: string; ink: string }> = {
  [MarkKind.TICK]: { disc: "bg-canvas", ink: "text-success-icon" },
  [MarkKind.CROSS]: {
    disc: "bg-destructive-bg",
    ink: "text-destructive-on-bg",
  },
  [MarkKind.EXCLAMATION]: {
    disc: "bg-warning-bg-subtle",
    ink: "text-warning-on-bg-subtle",
  },
  [MarkKind.DASH]: { disc: "bg-subtle", ink: "text-subtle" },
};

/** The tick, cross, dash or exclamation, in the slot the coin had. It lands itself when it mounts. */
export const ResultMark = ({ kind }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const { disc, ink } = COLOURS[kind];

  useLayoutEffect(() => {
    if (!box.current) return;
    return playResultMark(box.current, kind);
  }, [kind]);

  return (
    <div ref={box} aria-hidden="true" className={styles.box}>
      <div className={styles.slot}>
        <div data-part="markDisc" className={`${styles.disc} ${disc}`} />
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
          className={`${styles.svg} ${ink}`}>
          {kind === MarkKind.TICK ? <Tick /> : <Stroke kind={kind} />}
        </svg>
      </div>
    </div>
  );
};

const Tick = () => {
  return (
    <>
      <g data-part="burst" />
      <circle
        data-part="shock"
        cx="20"
        cy="20"
        r="14"
        strokeWidth="1.2"
        opacity="0"
        pathLength={1}
        className="stroke-success-bg-subtle"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      />
      <path
        data-part="markStroke"
        className={styles.stroke}
        d="M13.5 20.5 L18 25 L26.5 15.5"
        strokeWidth="2.6"
        pathLength={1}
      />
    </>
  );
};

/** Drawn on the 40-unit grid, copied from the qr app's `failure-mark.tsx`. */
const STROKES = {
  [MarkKind.CROSS]: "M15 15 L25 25 M25 15 L15 25",
  [MarkKind.EXCLAMATION]: "M20 13.5 L20 21.5 M20 26 L20 26.2",
  [MarkKind.DASH]: "M14.5 20 L25.5 20",
} as const;

const Stroke = ({ kind }: { kind: Exclude<MarkKind, MarkKind.TICK> }) => {
  return (
    <path
      data-part="markStroke"
      className={styles.stroke}
      d={STROKES[kind]}
      strokeWidth="2.4"
      pathLength={1}
    />
  );
};
