import styles from "./Coin.module.css";

/** The soft shadow on the floor under the coin. */
export const CoinShadow = () => {
  return (
    <i
      data-part="shadow"
      aria-hidden="true"
      className={styles.shadowSpot}
    />
  );
};
