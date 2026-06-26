import { Composition } from "remotion";
import {
  COMP_NAME,
  defaultReelProps,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  CompositionProps,
} from "../../types/constants";
import { ReelMain } from "./ReelComp/Main";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={COMP_NAME}
      component={ReelMain}
      durationInFrames={300}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      defaultProps={defaultReelProps}
      schema={CompositionProps}
      calculateMetadata={async ({ props }) => {
        const totalFrames = props.clips.reduce(
          (acc, c) => acc + (c.trimEndFrame - c.trimStartFrame),
          0,
        );
        return {
          durationInFrames: totalFrames > 0 ? totalFrames : 300,
        };
      }}
    />
  );
};
