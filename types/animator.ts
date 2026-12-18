import type { ReactNode } from "react";

/** Which stage is shown. Each animation adds its stages here. */
export enum AnimationType {
  PAYMENT_PROCESSING = "payment_processing",
  PAYMENT_SUCCESS = "payment_success",
  PAYMENT_FAILURE = "payment_failure",
  PAYMENT_TIMEOUT = "payment_timeout",
  PAYMENT_CANCELLED = "payment_cancelled",
}

/** The words and slots for the stage that is showing. Every slot takes any component of the app's. */
export type AnimationConfig = {
  title: string;
  description?: ReactNode;
  chip?: ReactNode;
  top?: ReactNode;
  action?: ReactNode;
  coinSign?: ReactNode;
};

export type StageProps = Pick<AnimationConfig, "coinSign">;

export type AnimatorProps = {
  component: AnimationType;
  config: AnimationConfig;
  label: string;
};
