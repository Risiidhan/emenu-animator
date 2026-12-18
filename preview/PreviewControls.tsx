import type { PreviewScenario } from "./previewContent";

type Props = {
  scenarios: PreviewScenario[];
  current: PreviewScenario;
  onPick: (scenario: PreviewScenario) => void;
  onReplay: () => void;
};

/** The screen picker that floats over the animation. */
export const PreviewControls = ({ scenarios, current, onPick, onReplay }: Props) => {
  return (
    <div
      style={{
        position: "fixed",
        top: 64,
        right: 8,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}>
      {scenarios.map((scenario) => (
        <button key={scenario.name} type="button" aria-pressed={scenario === current} onClick={() => onPick(scenario)}>
          {scenario.name}
        </button>
      ))}
      <button type="button" onClick={onReplay}>
        replay from start
      </button>
    </div>
  );
};
