import { useId } from "react";

import styles from "./Coin.module.css";
import { DIRHAM_SIGN_PATH } from "./dirhamSignPath";
import { COIN_HALF_DEPTH } from "../../animationUtils/coin/coinMotion";

// The sign is drawn at 50 px wide in the middle of the 120 px face.
const SIGN_TRANSFORM = `translate(35 ${60 - (24 * 50) / 56}) scale(${50 / 56})`;

const FRONT = `translateZ(${COIN_HALF_DEPTH}px)`;
const BACK = `rotateY(180deg) translateZ(${COIN_HALF_DEPTH}px)`;

type Props = {
  side: "front" | "back";
  /** The front's glint, which the climb sweeps over the face. */
  glint?: boolean;
};

/** One face of the coin: its rim, its field and the embossed dirham sign. */
export const CoinFace = ({ side, glint }: Props) => {
  // Each face needs its own ids; `useId` can hold characters a `url(#…)`
  // reference does not take.
  const id = useId().replace(/\W/g, "");
  const rim = `${id}-rim`;
  const field = `${id}-field`;
  const sign = `${id}-sign`;
  const gloss = `${id}-gloss`;
  const clip = `${id}-clip`;

  return (
    <div
      className={styles.face}
      style={{ transform: side === "front" ? FRONT : BACK }}>
      <svg
        viewBox="0 0 120 120"
        className={styles.faceSvg}
        aria-hidden="true"
        focusable="false">
        <defs>
          <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--coin-hi)" />
            <stop offset=".5" stopColor="var(--coin-base)" />
            <stop offset="1" stopColor="var(--coin-mid)" />
          </linearGradient>
          <linearGradient id={field} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--coin-mid)" />
            <stop offset=".55" stopColor="var(--coin-base)" />
            <stop offset="1" stopColor="var(--coin-hi)" />
          </linearGradient>
          <linearGradient id={gloss} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id={clip}>
            <circle cx="60" cy="60" r="58" />
          </clipPath>
          <path
            id={sign}
            d={DIRHAM_SIGN_PATH}
            transform={SIGN_TRANSFORM}
          />
        </defs>
        <circle cx="60" cy="60" r="58" fill={`url(#${rim})`} />
        <circle
          cx="60"
          cy="60"
          r="57.2"
          fill="none"
          stroke="var(--coin-deep)"
          strokeWidth="1.6"
        />
        <circle cx="60" cy="60" r="46" fill={`url(#${field})`} />
        <circle
          cx="60.6"
          cy="61"
          r="46"
          fill="none"
          stroke="var(--coin-ink)"
          strokeOpacity=".28"
          strokeWidth="1.4"
        />
        <circle
          cx="59.4"
          cy="59"
          r="46.4"
          fill="none"
          stroke="var(--coin-hi)"
          strokeOpacity=".9"
          strokeWidth=".9"
        />
        <circle
          cx="60"
          cy="60"
          r="51.6"
          fill="none"
          stroke="var(--coin-deep)"
          strokeOpacity=".45"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="0 5.4"
        />
        <g transform="translate(1.1 1.5)">
          <use href={`#${sign}`} fill="var(--coin-ink)" opacity=".38" />
        </g>
        <g transform="translate(-.7 -.7)">
          <use href={`#${sign}`} fill="var(--coin-hi)" />
        </g>
        <use href={`#${sign}`} fill="var(--coin-deep)" />
        {glint && <CoinGlint clip={clip} gloss={gloss} />}
      </svg>
    </div>
  );
};

type GlintProps = {
  /** The id of the clip path that keeps the glint on the face. */
  clip: string;
  /** The id of the gradient the glint is filled with. */
  gloss: string;
};

/** The highlight that the climb sweeps over the front face, clipped to it. */
const CoinGlint = ({ clip, gloss }: GlintProps) => {
  return (
    <g clipPath={`url(#${clip})`}>
      <g transform="rotate(24 60 60)">
        <rect
          data-part="glint"
          x="-60"
          y="-30"
          width="28"
          height="180"
          fill={`url(#${gloss})`}
        />
      </g>
    </g>
  );
};
