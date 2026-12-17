import { useState } from "react";

import { Animator, type AnimationType } from "..";

import { PREVIEW_CONTENT, PREVIEW_TYPES } from "./previewContent";
import { PreviewControls } from "./PreviewControls";

/** Shows the animation and lets you switch its stage, as the API's answer would. */
export const Preview = () => {
  const [type, setType] = useState<AnimationType | undefined>(PREVIEW_TYPES[0]);
  const [run, setRun] = useState(0);

  const replay = () => {
    setType(PREVIEW_TYPES[0]);
    setRun((count) => count + 1);
  };

  if (type === undefined) {
    return <p style={{ padding: 16 }}>No animations yet.</p>;
  }

  return (
    <>
      <Animator key={run} component={type} config={PREVIEW_CONTENT[type]} label="Preview" />
      <PreviewControls types={PREVIEW_TYPES} current={type} onPick={setType} onReplay={replay} />
    </>
  );
};
