import { motion } from "motion/react";
import { AnimationType, type AnimationConfig } from "..";

/** One screen of the design: a stage and the words the app would pass it. */
export type PreviewScenario = {
  name: string;
  component: AnimationType;
  config: AnimationConfig;
};

const tryAgain = (
  <div style={{ padding: 16 }}>
    <button type="button" style={{ width: "100%", padding: 12 }}>
      Try again
    </button>
  </div>
);

const checkStatus = (
  <div style={{ padding: 16 }}>
    <button type="button" style={{ width: "100%", padding: 12 }}>
      Check status
    </button>
  </div>
);

/** The design's offline banner: a pill at the top that drops in. The path is Phosphor's "wifi-slash". */
const offlineBanner = (
  <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.24, ease: [0.25, 0.1, 0.25, 1] }}
    className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-medium bg-warning-bg-high px-4 py-2 text-sm/4 font-medium whitespace-nowrap text-strong">
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className="size-[18px] flex-none">
      <path d="M213.92,210.62a8,8,0,1,1-11.84,10.76l-52-57.15a60,60,0,0,0-57.41,7.24,8,8,0,1,1-9.42-12.93A75.43,75.43,0,0,1,128,144c1.28,0,2.55,0,3.82.1L104.9,114.49A108,108,0,0,0,61,135.31,8,8,0,0,1,49.73,134,8,8,0,0,1,51,122.77a124.27,124.27,0,0,1,41.71-21.66L69.37,75.4a155.43,155.43,0,0,0-40.29,24A8,8,0,0,1,18.92,87,171.87,171.87,0,0,1,58,62.86L42.08,45.38A8,8,0,1,1,53.92,34.62ZM128,192a12,12,0,1,0,12,12A12,12,0,0,0,128,192ZM237.08,87A172.3,172.3,0,0,0,106,49.4a8,8,0,1,0,2,15.87A158.33,158.33,0,0,1,128,64a156.25,156.25,0,0,1,98.92,35.37A8,8,0,0,0,237.08,87ZM195,135.31a8,8,0,0,0,11.24-1.3,8,8,0,0,0-1.3-11.24,124.25,124.25,0,0,0-51.73-24.2A8,8,0,1,0,150,114.24,108.12,108.12,0,0,1,195,135.31Z" />
    </svg>
    <span>No internet connection</span>
  </motion.div>
);

const savedChip = (
  <span className="rounded-full border border-success-border bg-success-bg-subtle px-4 py-2 text-sm/4 font-medium whitespace-nowrap text-success-on-bg-subtle">
    You saved AED 12.00
  </span>
);

/** Every screen the preview offers, first one shown on load. */
export const PREVIEW_SCENARIOS: PreviewScenario[] = [
  {
    name: "processing",
    component: AnimationType.PAYMENT_PROCESSING,
    config: { title: "Processing payment", description: "Please wait while we confirm your payment…" },
  },
  {
    name: "still confirming",
    component: AnimationType.PAYMENT_PROCESSING,
    config: { title: "Still confirming with your bank", description: "This can take a few seconds. Please keep this page open." },
  },
  {
    name: "offline",
    component: AnimationType.PAYMENT_PROCESSING,
    config: {
      title: "You're offline",
      description: "Check your connection. We'll keep checking your payment as soon as you're back online.",
      top: offlineBanner,
    },
  },
  {
    name: "success",
    component: AnimationType.PAYMENT_SUCCESS,
    config: { title: "Payment successful", description: "AED 372.41 paid", chip: savedChip },
  },
  {
    name: "failed",
    component: AnimationType.PAYMENT_FAILURE,
    config: { title: "Payment didn't go through", description: "Your payment couldn't be completed. Please try again.", action: tryAgain },
  },
  {
    name: "declined",
    component: AnimationType.PAYMENT_FAILURE,
    config: { title: "Payment declined", description: "Your bank declined this payment. Try another card or method.", action: tryAgain },
  },
  {
    name: "verification",
    component: AnimationType.PAYMENT_FAILURE,
    config: { title: "Verification failed", description: "We couldn't verify this payment. Please try again.", action: tryAgain },
  },
  {
    name: "cancelled",
    component: AnimationType.PAYMENT_CANCELLED,
    config: { title: "Payment cancelled", description: "You cancelled the payment. Nothing was charged.", action: tryAgain },
  },
  {
    name: "timeout",
    component: AnimationType.PAYMENT_TIMEOUT,
    config: {
      title: "We couldn't confirm your payment",
      description: "Please don't pay again yet. Check the status to see if it went through.",
      action: checkStatus,
    },
  },
];
