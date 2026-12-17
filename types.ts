import type { ReactNode } from "react";

/** Which stage is shown. Each animation adds its stages here. */
export enum AnimationType {
  PAYMENT_PROCESSING = "payment_processing",
  PAYMENT_SUCCESS = "payment_success",
  PAYMENT_FAILED = "payment_failed",
}

export enum FlyerLineDirection {
  UP_DOWN = "up_down",
  DOWN_UP = "down_up",
}

export enum CoinState {
  INITIALISE = "initialise",
  STABLE = "stable",
  RISING = "rising",
  FLY_OFF = "fly_off",
  DROPPING = "dropping",
}

export enum MarkKind {
  TICK = "tick",
  CROSS = "cross",
}

/** What the app passes in for the stage that is showing. */
export type StageContent = {
  title: string;
  description?: ReactNode;
  /** Above the hero: a banner or a chip. */
  top?: ReactNode;
  /** Below the words: a button or a sheet. */
  action?: ReactNode;
};

export type AnimatorProps = StageContent & {
  /** The app sets it from the API's answer. */
  animationType: AnimationType;
  /** What a screen reader calls the screen. */
  label: string;
};
