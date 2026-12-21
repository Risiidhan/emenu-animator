import type { AnimationType } from "..";

type Props = {
  types: AnimationType[];
  current: AnimationType;
  onPick: (type: AnimationType) => void;
  onReplay: () => void;
};

/** The stage picker that floats over the animation. */
export const PreviewControls = ({ types, current, onPick, onReplay }: Props) => {
  return (
    <div
      style={{
        position: "fixed",
        top: 8,
        right: 8,
        zIndex: 10,
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}>
      {types.map((type) => (
        <button key={type} type="button" aria-pressed={type === current} onClick={() => onPick(type)}>
          {type}
        </button>
      ))}
      <button type="button" onClick={onReplay}>
        replay from start
      </button>
    </div>
  );
};
