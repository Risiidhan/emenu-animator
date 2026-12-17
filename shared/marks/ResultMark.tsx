import { useLayoutEffect, useRef } from "react";

import { playResultMark } from "../../animationUtils/resultMark/resultMarkAnimations";
import { MarkKind } from "../../types/resultMark";

import styles from "./ResultMark.module.css";

type Props = {
  kind: MarkKind;
};

/** The tick or the cross, in the slot the coin had. It lands itself when it mounts. */
export const ResultMark = ({ kind }: Props) => {
  const box = useRef<HTMLDivElement>(null);
  const tick = kind === MarkKind.TICK;

  useLayoutEffect(() => {
    if (!box.current) return;
    return playResultMark(box.current, kind);
  }, [kind]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={styles.box}>
      <div className={styles.slot}>
        <div data-part="markDisc" className={`${styles.disc} ${tick ? "bg-canvas" : "bg-destructive-bg"}`} />
        <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" focusable="false" className={`${styles.svg} ${tick ? "text-success-icon" : "text-destructive-on-bg"}`}>
          {tick ? <Tick /> : <Cross />}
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
      <path data-part="markStroke" className={styles.stroke} d="M13.5 20.5 L18 25 L26.5 15.5" strokeWidth="2.6" pathLength={1} />
    </>
  );
};

const Cross = () => {
  return <path data-part="markStroke" className={styles.stroke} d="M15 15 L25 25 M25 15 L15 25" strokeWidth="2.4" pathLength={1} />;
};
