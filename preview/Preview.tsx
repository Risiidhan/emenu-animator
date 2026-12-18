import { useState } from "react";

import { Animator } from "..";

import { PREVIEW_SCENARIOS } from "./previewContent";
import { PreviewControls } from "./PreviewControls";

/** Shows the animation and lets you switch its screen, as the API's answer would. */
export const Preview = () => {
  const [current, setCurrent] = useState(PREVIEW_SCENARIOS[0]);
  const [run, setRun] = useState(0);

  const replay = () => {
    setCurrent(PREVIEW_SCENARIOS[0]);
    setRun((count) => count + 1);
  };

  if (current === undefined) {
    return <p style={{ padding: 16 }}>No animations yet.</p>;
  }

  return (
    <>
      <Animator key={run} component={current.component} config={current.config} label="Preview" />
      <PreviewControls scenarios={PREVIEW_SCENARIOS} current={current} onPick={setCurrent} onReplay={replay} />
    </>
  );
};
