import { Coin } from "../shared/coin/Coin";
import { SuccessEffect } from "../shared/effects/SuccessEffect";
import { ResultMark } from "../shared/marks/ResultMark";
import { CoinState, MarkKind } from "../types";

/**
 * The success stage: the coin flies off, the green plume spreads and the
 * tick lands where the coin was.
 * `Animator` calls this as a plain function, so no hooks in here.
 */
export const PaymentSuccess = () => {
  return (
    <>
      <SuccessEffect key="effect" />
      <Coin key="coin" state={CoinState.FLY_OFF} />
      <ResultMark key="mark" kind={MarkKind.TICK} />
    </>
  );
};
