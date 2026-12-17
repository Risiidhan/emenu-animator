import type { CSSProperties } from "react";

import styles from "./Coin.module.css";

/** The air lines' places across the coin, in %. */
const AIR_LINES = [30, 50, 70] as const;

/** Short lines of air drifting down under the climbing coin; out of sight at rest. */
export const CoinAir = () => {
  return (
    <div data-part="air" className={styles.air}>
      {AIR_LINES.map((x) => (
        <i key={x} style={{ "--x": `${x}%` } as CSSProperties} />
      ))}
    </div>
  );
};
