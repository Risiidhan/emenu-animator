import { FlyerLines } from "../shared/backgrounds/FlyerLines";
import { Coin } from "../shared/coin/Coin";
import { ResultMark } from "../shared/marks/ResultMark";
import { CoinState } from "../types/coin";
import { FlyerLineDirection } from "../types/flyerLines";
import { MarkKind } from "../types/resultMark";


export const PaymentTimeout = () => {
  return (
    <>
      <FlyerLines key="lines" direction={FlyerLineDirection.DOWN_UP} />
      <Coin key="coin" state={CoinState.DROPPING} />
      <ResultMark key="mark" kind={MarkKind.EXCLAMATION} />
    </>
  );
};
