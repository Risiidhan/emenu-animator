import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: ReactNode;
};

const SWAP_OUT_SECONDS = 0.16;
const SWAP_IN_SECONDS = 0.25;

/** The title and description under the hero. They swap in place when the title changes. */
export const Words = ({ title, description }: Props) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={title}
        style={{ textAlign: "center" }}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0, transition: { duration: SWAP_IN_SECONDS } }}
        exit={{ opacity: 0, transition: { duration: SWAP_OUT_SECONDS } }}>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </motion.div>
    </AnimatePresence>
  );
};
