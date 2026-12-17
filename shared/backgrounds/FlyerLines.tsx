import { motion } from "motion/react";

import { flyerLinesAnimations } from "../../animationUtils/flyerLinesAnimations";
import type { FlyerLineDirection } from "../../types";

type Props = {
  direction: FlyerLineDirection;
};

/** Lines streaming past the hero. Placeholder drawing. */
export const FlyerLines = ({ direction }: Props) => {
  return (
    <motion.div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0 }}
      variants={flyerLinesAnimations}
      animate={direction}
    />
  );
};
