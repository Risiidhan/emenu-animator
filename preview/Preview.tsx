import { useState } from "react";

import { AnimationType, Animator } from "..";

import { PREVIEW_CONTENT } from "./previewContent";
import { PreviewControls } from "./PreviewControls";

const TYPES = Object.values(AnimationType) as AnimationType[];

/** Shows the animation and lets you switch its stage, as the API's answer would. */
export const Preview = () => {
  const [type, setType] = useState<AnimationType | undefined>(TYPES[0]);
  const [run, setRun] = useState(0);

  const replay = () => {
    setType(TYPES[0]);
    setRun((count) => count + 1);
  };

  if (type === undefined) {
    return <p style={{ padding: 16 }}>No animations yet.</p>;
  }

  return (
    <>
      <Animator key={run} animationType={type} label="Preview" {...PREVIEW_CONTENT[type]} />
      <PreviewControls types={TYPES} current={type} onPick={setType} onReplay={replay} />
    </>
  );
};
