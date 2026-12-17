import type { Variants } from "motion/react";

// Placeholder values: how the tick and the cross arrive.
export const resultMarkAnimations: Variants = {
  hidden: { scale: 0, opacity: 0 },
  shown: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.34, ease: [0.34, 1.5, 0.5, 1] },
  },
};
