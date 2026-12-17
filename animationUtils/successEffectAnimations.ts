import type { Variants } from "motion/react";

// Placeholder values: the green plume that spreads over the screen.
export const successEffectAnimations: Variants = {
  hidden: { clipPath: "circle(0% at 50% 40%)" },
  shown: {
    clipPath: "circle(150% at 50% 40%)",
    transition: { duration: 0.49, ease: [0.3, 0.7, 0.2, 1] },
  },
};
