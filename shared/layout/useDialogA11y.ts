import { useEffect, useRef } from "react";

/**
 * Keyboard and screen reader support for a full-screen animation.
 * Placeholder: it only takes focus for now. Still to add: keeping Tab inside
 * the screen, announcing `announcement` when it changes, and handing focus
 * back when the screen exits.
 */
export const useDialogA11y = <T extends HTMLElement>(
  announcement: string,
) => {
  const ref = useRef<T>(null);

  useEffect(() => {
    ref.current?.setAttribute("tabindex", "-1");
    ref.current?.focus();
  }, []);

  useEffect(() => {
    // The announcement to a live region goes here.
  }, [announcement]);

  return ref;
};
