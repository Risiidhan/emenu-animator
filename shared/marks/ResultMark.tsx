import { motion } from "motion/react";

import { resultMarkAnimations } from "../../animationUtils/resultMarkAnimations";
import { MarkKind } from "../../types";

type Props = {
  kind: MarkKind;
};

const PATHS: Record<MarkKind, string> = {
  [MarkKind.TICK]: "M12 20.5l5.5 5.5L28.5 15",
  [MarkKind.CROSS]: "M14 14l12 12M26 14L14 26",
};

/** The tick or the cross that lands where the coin was. Placeholder drawing. */
export const ResultMark = ({ kind }: Props) => {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      width={112}
      height={112}
      style={{ gridArea: "1 / 1" }}
      variants={resultMarkAnimations}
      initial="hidden"
      animate="shown">
      <circle cx="20" cy="20" r="14" fill="currentColor" />
      <path d={PATHS[kind]} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  );
};
