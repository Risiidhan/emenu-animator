import { motion } from "motion/react";

import { coinAnimations } from "../../animationUtils/coinAnimations";
import { CoinState } from "../../types";

type Props = {
  state: CoinState;
};

/** The coin. Placeholder drawing: the 3D coin artwork is ported in later. */
export const Coin = ({ state }: Props) => {
  return (
    <motion.div
      aria-hidden="true"
      style={{ gridArea: "1 / 1", width: 112, height: 112, borderRadius: "50%", background: "gold" }}
      variants={coinAnimations}
      initial={CoinState.INITIALISE}
      animate={state}
    />
  );
};
