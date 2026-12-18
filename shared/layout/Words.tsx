import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import styles from "./Words.module.css";
import { playWordsLayer } from "../../animationUtils/words/wordsAnimations";
import { AnimationType } from "../../types/animator";

type Props = {
  animationType: AnimationType;
  title: string;
  description?: ReactNode;
  chip?: ReactNode;
};

type Layer = Props;

/**
 * The title and description under the hero. When the stage changes the old
 * words stay in place, out of sight and out of reach, as the motion fades
 * them out and the new ones rise in the same cell (the block never moves).
 * Each layer plays its own motion: it rises in as its stage begins, or
 * fades out when it is the one that left.
 */
export const Words = (props: Props) => {
  const [tracked, setTracked] = useState<Layer>(props);
  const [leaving, setLeaving] = useState<Layer | null>(null);

  if (tracked.animationType !== props.animationType) {
    setLeaving(tracked);
    setTracked(props);
  } else if (
    tracked.title !== props.title ||
    tracked.description !== props.description ||
    tracked.chip !== props.chip
  ) {
    setTracked(props);
  }

  return (
    <div className={styles.words}>
      {leaving && (
        <WordsLayer {...leaving} leavingTo={props.animationType} />
      )}
      <WordsLayer {...props} />
    </div>
  );
};

/** `leavingTo` is the stage that has taken over, when this layer is the old words on their way out. */
const WordsLayer = ({
  animationType,
  title,
  description,
  chip,
  leavingTo,
}: Layer & { leavingTo?: AnimationType }) => {
  const layer = useRef<HTMLDivElement>(null);
  const paid = animationType === AnimationType.PAYMENT_SUCCESS;
  const leaving = leavingTo !== undefined;

  useLayoutEffect(() => {
    if (!layer.current) return;
    return playWordsLayer(layer.current, animationType, leavingTo);
  }, [animationType, leavingTo]);

  return (
    <div
      ref={layer}
      className={`${styles.layer} relative ${paid ? styles.paid : ""} ${leaving ? styles.leaving : ""}`}
      aria-hidden={leaving || undefined}
      inert={leaving}>
      <h1
        data-part={paid ? "paidHeading" : undefined}
        className={`${styles.heading} ${paid ? "text-on-strong" : "text-strong"}`}>
        {title}
      </h1>

      {description && (
        <div
          data-part={paid ? "paidAmount" : undefined}
          className={
            paid
              ? `${styles.amount} text-on-strong`
              : `${styles.body} text-subtle`
          }>
          {description}
        </div>
      )}
      {/* Hangs under the words, out of the layout, so nothing shifts for it. */}
      {chip && (
        <div
          data-part="chip"
          className="absolute inset-x-0 top-full mt-3 flex justify-center">
          {chip}
        </div>
      )}
    </div>
  );
};
