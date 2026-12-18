import type { CSSProperties } from "react";

import styles from "./Coin.module.css";

/** The streaks' places across the coin, in %, and their lengths, in px. */
const STREAKS = {
  down: [
    [18, 70],
    [34, 118],
    [50, 150],
    [66, 104],
    [82, 64],
  ],
  up: [
    [22, 80],
    [40, 120],
    [60, 110],
    [78, 70],
  ],
} as const;

type Props = {
  /** Under the coin as it shoots up, or above it as it falls. */
  direction: keyof typeof STREAKS;
};

/** The streaks that travel with the coin; out of sight at rest. */
export const CoinStreaks = ({ direction }: Props) => {
  return (
    <div
      data-part={direction === "up" ? "streaksUp" : "streaks"}
      className={
        direction === "up"
          ? `${styles.streaks} ${styles.streaksUp}`
          : styles.streaks
      }>
      {STREAKS[direction].map(([x, height]) => (
        <i
          key={x}
          style={
            { "--x": `${x}%`, "--h": `${height}px` } as CSSProperties
          }
        />
      ))}
    </div>
  );
};
