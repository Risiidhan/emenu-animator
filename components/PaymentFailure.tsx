import { FlyerLines } from "../shared/backgrounds/FlyerLines";
import { Coin } from "../shared/coin/Coin";
import { ResultMark } from "../shared/marks/ResultMark";
import { CoinState, FlyerLineDirection, MarkKind } from "../types";


export const PaymentFailure = () => {
  return (
    <>
      <FlyerLines key="lines" direction={FlyerLineDirection.DOWN_UP} />
      <Coin key="coin" state={CoinState.DROPPING} />
      <ResultMark key="mark" kind={MarkKind.CROSS} />
    </>
  );
};
