import { useLayoutEffect, useRef } from "react";

import { playSuccessEffect } from "../../animationUtils/successEffect/successEffectAnimations";

import styles from "./SuccessEffect.module.css";

/**
 * The green that fills the screen on success: a soft rim and the plume in
 * front of it. `playSuccessEffect` shapes them when it mounts.
 */
export const SuccessEffect = () => {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!root.current) return;
    return playSuccessEffect(root.current);
  }, []);

  return (
    <div ref={root} aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: -1, pointerEvents: "none" }}>
      <div className={styles.rimBlur}>
        <div data-part="rim" className={`${styles.rim} bg-success-border`} />
      </div>
      <div data-part="plume" className={`${styles.plume} bg-success-bg`} />
    </div>
  );
};
