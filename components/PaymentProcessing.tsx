import { FlyerLines } from "../shared/backgrounds/FlyerLines";
import { Coin } from "../shared/coin/Coin";
import { CoinState } from "../types/coin";
import { FlyerLineDirection } from "../types/flyerLines";

/**
 * The processing stage: the coin climbs while the lines stream down.
 * `Animator` calls this as a plain function, so no hooks in here.
 */
export const PaymentProcessing = () => {
  return (
    <>
      <FlyerLines key="lines" direction={FlyerLineDirection.UP_DOWN} />
      <Coin key="coin" state={CoinState.RISING} />
    </>
  );
};
