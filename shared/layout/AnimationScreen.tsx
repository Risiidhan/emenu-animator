import type { ReactNode } from "react";

import { useDialogA11y } from "./useDialogA11y";
import { Words } from "./Words";

type Props = {
  label: string;
  title: string;
  description?: ReactNode;
  top?: ReactNode;
  action?: ReactNode;
  /** The stage's parts: the hero, its background and its effects. */
  children: ReactNode;
};

/** The frame every animation is drawn in: fixed places for each part. */
export const AnimationScreen = ({
  label,
  title,
  description,
  top,
  action,
  children,
}: Props) => {
  const ref = useDialogA11y<HTMLDivElement>(title);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "#fff",
      }}>
      {top && <div style={{ position: "absolute", top: 0, insetInline: 0 }}>{top}</div>}
      {/* Hero parts stack in one cell; full-screen parts place themselves against the screen. */}
      <div style={{ display: "grid", placeItems: "center" }}>{children}</div>
      <Words title={title} description={description} />
      {action && <div style={{ position: "absolute", bottom: 0, insetInline: 0 }}>{action}</div>}
    </div>
  );
};
