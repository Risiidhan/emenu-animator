import type { ReactElement } from "react";

import { PaymentCancelled } from "./components/PaymentCancelled";
import { PaymentFailure } from "./components/PaymentFailure";
import { PaymentProcessing } from "./components/PaymentProcessing";
import { PaymentSuccess } from "./components/PaymentSuccess";
import { PaymentTimeout } from "./components/PaymentTimeout";
import { AnimationScreen } from "./shared/layout/AnimationScreen";
import {
  AnimationType,
  type AnimatorProps,
  type StageProps,
} from "./types/animator";

/** Each animation adds its stages here: the type, and the stage in `components/`. */
const ComponentToTypeMap: Record<
  AnimationType,
  (props: StageProps) => ReactElement
> = {
  [AnimationType.PAYMENT_PROCESSING]: PaymentProcessing,
  [AnimationType.PAYMENT_SUCCESS]: PaymentSuccess,
  [AnimationType.PAYMENT_FAILURE]: PaymentFailure,
  [AnimationType.PAYMENT_TIMEOUT]: PaymentTimeout,
  [AnimationType.PAYMENT_CANCELLED]: PaymentCancelled,
};

/**
 * Shows the stage that `component` names, with the words in `config`.
 *
 * The stage is called as a function, not rendered as `<Stage />`, so its
 * parts belong to this component. A part with the same key in two stages
 * therefore stays mounted when the stage changes and animates on from
 * where it is.
 */
export const Animator = ({ component, config, label }: AnimatorProps) => {
  const stage = ComponentToTypeMap[component];
  const { coinSign, ...screen } = config;

  return (
    <AnimationScreen animationType={component} label={label} {...screen}>
      {stage({ coinSign })}
    </AnimationScreen>
  );
};
