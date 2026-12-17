import { AnimationType, type AnimationConfig } from "..";

/** The stages the preview offers, first one shown on load. Each animation adds its own. */
export const PREVIEW_TYPES: AnimationType[] = [
  AnimationType.PAYMENT_PROCESSING,
  AnimationType.PAYMENT_SUCCESS,
  AnimationType.PAYMENT_FAILURE,
];

/** Sample words for each stage, as the app would pass them. */
export const PREVIEW_CONTENT: Record<AnimationType, AnimationConfig> = {
  [AnimationType.PAYMENT_PROCESSING]: {
    title: "Processing payment",
    description: "Please wait while we confirm your payment…",
  },
  [AnimationType.PAYMENT_SUCCESS]: {
    title: "Payment successful",
    description: "AED 372.41 paid",
  },
  [AnimationType.PAYMENT_FAILURE]: {
    title: "Payment didn't go through",
    description: "Your payment couldn't be completed. Please try again.",
    action: (
      <div style={{ padding: 16 }}>
        <button type="button" style={{ width: "100%", padding: 12 }}>
          Try again
        </button>
      </div>
    ),
  },
};
