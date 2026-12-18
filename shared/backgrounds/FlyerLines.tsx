import { useLayoutEffect, useRef } from "react";

import {
  clearFlyerLines,
  playFlyerLines,
} from "../../animationUtils/flyerLines/flyerLinesAnimations";
import type { FlyerLineDirection } from "../../types/flyerLines";

type Props = {
  direction: FlyerLineDirection;
};

/**
 * The layer the speed lines stream in: as big as the screen, behind the
 * hero. `playFlyerLines` makes and moves the lines of `direction`.
 */
export const FlyerLines = ({ direction }: Props) => {
  const field = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!field.current) return;
    return playFlyerLines(field.current, direction);
  }, [direction]);

  // Declared after the one above, so on unmount it runs after the lines are let go.
  useLayoutEffect(() => {
    const element = field.current;
    return () => {
      if (element) clearFlyerLines(element);
    };
  }, []);

  return (
    <div
      ref={field}
      data-direction={direction}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: -2,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    />
  );
};
