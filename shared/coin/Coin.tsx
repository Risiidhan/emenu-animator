import { useLayoutEffect, useRef, type ReactNode } from "react";

import styles from "./Coin.module.css";
import { CoinAir } from "./CoinAir";
import { CoinFace } from "./CoinFace";
import { CoinShadow } from "./CoinShadow";
import { CoinStreaks } from "./CoinStreaks";
import { playCoinState } from "../../animationUtils/coin/coinAnimations";
import { COIN_EDGE_OFFSETS } from "../../animationUtils/coin/coinMotion";
import type { CoinState } from "../../types/coin";

type Props = {
  state: CoinState;
  sign?: ReactNode;
};

/**
 * The coin in its slot: 112 px of coin in a 220 x 128 box. It draws itself;
 * `playCoinState` moves its layers whenever `state` changes.
 */
export const Coin = ({ state, sign }: Props) => {
  const box = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!box.current) return;
    return playCoinState(box.current, state);
  }, [state]);

  return (
    <div ref={box} className={styles.box} aria-hidden="true">
      <CoinShadow />
      <div data-part="lift" className={styles.lift}>
        <CoinStreaks direction="down" />
        <CoinStreaks direction="up" />
        <CoinAir />
        <div data-part="squash" className={styles.fill}>
          <div data-part="bob" className={styles.fill}>
            <div
              data-part="tilt"
              className={`${styles.coin} ${styles.fill}`}>
              <div data-part="wobble" className={styles.wobble}>
                <div data-part="spin" className={styles.stack}>
                  {COIN_EDGE_OFFSETS.map((offset) => (
                    <i
                      key={offset}
                      className={styles.edge}
                      style={{ transform: `translateZ(${offset}px)` }}
                    />
                  ))}
                  <CoinFace side="front" glint sign={sign} />
                  <CoinFace side="back" sign={sign} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
