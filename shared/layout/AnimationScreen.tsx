import { motion } from "motion/react";
import type { ReactNode } from "react";

import styles from "./AnimationScreen.module.css";
import { useDialogA11y } from "./useDialogA11y";
import { Words } from "./Words";
import { actionAnimations } from "../../animationUtils/words/wordsAnimations";
import type { AnimationType } from "../../types/animator";

type Props = {
  animationType: AnimationType;
  label: string;
  title: string;
  description?: ReactNode;
  chip?: ReactNode;
  top?: ReactNode;
  action?: ReactNode;
  /** The stage's parts: the hero, its background and its effects. */
  children: ReactNode;
};

/** The frame every animation is drawn in: fixed places for each part. */
export const AnimationScreen = ({
  animationType,
  label,
  title,
  description,
  chip,
  top,
  action,
  children,
}: Props) => {
  const ref = useDialogA11y<HTMLDivElement>(title);

  return (
    <div
      ref={ref}
      data-animation-screen=""
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={`${styles.screen} bg-canvas text-default`}>
      {top && <div className={styles.top}>{top}</div>}

      <div className={styles.column}>
        {/* Hero parts stack in one cell; full-screen parts place themselves against the screen. */}
        <div className={styles.hero}>{children}</div>

        <Words
          animationType={animationType}
          title={title}
          description={description}
          chip={chip}
        />
      </div>
      {action && (
        <motion.div
          key={animationType}
          className={styles.action}
          variants={actionAnimations}
          initial="hidden"
          animate="shown">
          {action}
        </motion.div>
      )}
    </div>
  );
};
