import type { ReactElement } from "react";

import { PaymentFailure } from "./components/PaymentFailure";
import { PaymentProcessing } from "./components/PaymentProcessing";
import { PaymentSuccess } from "./components/PaymentSuccess";
import { AnimationScreen } from "./shared/layout/AnimationScreen";
import { AnimationType, type AnimatorProps } from "./types";

/** Each animation adds its stages here: the type, and the stage in `components/`. */
const ComponentToTypeMap: Record<AnimationType, () => ReactElement> = {
  [AnimationType.PAYMENT_PROCESSING]: PaymentProcessing,
  [AnimationType.PAYMENT_SUCCESS]: PaymentSuccess,
  [AnimationType.PAYMENT_FAILED]: PaymentFailure,
};

/**
 * Shows the stage that `animationType` names.
 *
 * The stage is called as a function, not rendered as `<Stage />`, so its
 * parts belong to this component. A part with the same key in two stages
 * therefore stays mounted when the stage changes and animates on from
 * where it is.
 */
export const Animator = ({ animationType, label, title, description, top, action }: AnimatorProps) => {
  const stage = ComponentToTypeMap[animationType];

  return (
    <AnimationScreen label={label} title={title} description={description} top={top} action={action}>
      {stage()}
    </AnimationScreen>
  );
};
