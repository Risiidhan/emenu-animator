import { FlyerLines } from "../shared/backgrounds/FlyerLines";
import { Coin } from "../shared/coin/Coin";
import { SuccessEffect } from "../shared/effects/SuccessEffect";
import { ResultMark } from "../shared/marks/ResultMark";
import type { StageProps } from "../types/animator";
import { CoinState } from "../types/coin";
import { FlyerLineDirection } from "../types/flyerLines";
import { MarkKind } from "../types/resultMark";

/**
 * The success stage: the coin flies off, the green plume spreads and the
 * tick lands where the coin was. The speed lines carry on through the
 * flight, then fade.
 * `Animator` calls this as a plain function, so no hooks in here.
 */
export const PaymentSuccess = ({ coinSign }: StageProps) => {
  return (
    <>
      <FlyerLines key="lines" direction={FlyerLineDirection.UP_DOWN} />
      <SuccessEffect key="effect" />
      <Coin key="coin" state={CoinState.FLY_OFF} sign={coinSign} />
      <ResultMark key="mark" kind={MarkKind.TICK} />
    </>
  );
};
