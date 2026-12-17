import type { Variants } from "motion/react";

import { FlyerLineDirection } from "../types";

// Placeholder values: lines streaming past, by direction.
export const flyerLinesAnimations: Variants = {
  [FlyerLineDirection.UP_DOWN]: {
    y: ["-100%", "100%"],
    transition: { duration: 0.6, ease: "linear", repeat: Infinity },
  },
  [FlyerLineDirection.DOWN_UP]: {
    y: ["100%", "-100%"],
    transition: { duration: 0.6, ease: "linear", repeat: Infinity },
  },
};
