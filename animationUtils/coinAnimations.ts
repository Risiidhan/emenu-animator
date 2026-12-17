import type { Variants } from "motion/react";

import { CoinState } from "../types";

// Placeholder values. The real keyframes and timings are ported from the
// coin payment design.
export const coinAnimations: Record<CoinState, Variants[string]> = {
  [CoinState.INITIALISE]: { y: 600, opacity: 0 },
  [CoinState.STABLE]: { y: 0, opacity: 1 },
  [CoinState.RISING]: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.98, ease: [0.08, 0.8, 0.25, 1] },
  },
  [CoinState.FLY_OFF]: {
    y: -700,
    transition: { duration: 0.45, ease: [0.6, 0, 0.9, 0.35] },
  },
  [CoinState.DROPPING]: {
    y: 700,
    transition: { duration: 0.64, ease: [0.5, 0, 0.95, 0.45] },
  },
};
