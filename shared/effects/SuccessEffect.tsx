import { motion } from "motion/react";

import { successEffectAnimations } from "../../animationUtils/successEffectAnimations";

/** The green plume that spreads over the screen on success. Placeholder drawing. */
export const SuccessEffect = () => {
  return (
    <motion.div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, background: "#e7f6ec" }}
      variants={successEffectAnimations}
      initial="hidden"
      animate="shown"
    />
  );
};
