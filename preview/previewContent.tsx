import type { AnimationType, StageContent } from "..";

/** The stages the preview offers, first one shown on load. Each animation adds its own. */
export const PREVIEW_TYPES: AnimationType[] = [];

/** Sample words for each stage, as the app would pass them. */
export const PREVIEW_CONTENT: Record<AnimationType, StageContent> = {};
