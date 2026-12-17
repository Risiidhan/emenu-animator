import type { ReactNode } from "react";

/** Which stage is shown. Each animation adds its stages here. */
export enum AnimationType {
  PAYMENT_PROCESSING = "payment_processing",
  PAYMENT_SUCCESS = "payment_success",
  PAYMENT_FAILURE = "payment_failure",
}

/** The words and slots for the stage that is showing. */
export type AnimationConfig = {
  title: string;
  description?: ReactNode;
  top?: ReactNode;
  action?: ReactNode;
};

export type AnimatorProps = {
  component: AnimationType;
  config: AnimationConfig;
  label: string;
};
