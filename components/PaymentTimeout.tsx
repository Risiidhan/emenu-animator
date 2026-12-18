import { FlyerLines } from "../shared/backgrounds/FlyerLines";
import { Coin } from "../shared/coin/Coin";
import { ResultMark } from "../shared/marks/ResultMark";
import type { StageProps } from "../types/animator";
import { CoinState } from "../types/coin";
import { FlyerLineDirection } from "../types/flyerLines";
import { MarkKind } from "../types/resultMark";


export const PaymentTimeout = ({ coinSign }: StageProps) => {
  return (
    <>
      <FlyerLines key="lines" direction={FlyerLineDirection.DOWN_UP} />
      <Coin key="coin" state={CoinState.DROPPING} sign={coinSign} />
      <ResultMark key="mark" kind={MarkKind.EXCLAMATION} />
    </>
  );
};
