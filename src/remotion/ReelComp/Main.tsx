import { AbsoluteFill, Sequence, Video, useVideoConfig } from "remotion";
import { z } from "zod";
import { ClipSchema, CompositionProps } from "../../../types/constants";
import { CaptionOverlay } from "./CaptionOverlay";
import { TitleCard } from "./TitleCard";

type Props = z.infer<typeof CompositionProps>;

export const ReelMain: React.FC<Props> = ({ clips, title }) => {
  const { fps } = useVideoConfig();

  // Compute cumulative start frames for each clip
  const clipSegments = clips.map((clip, i) => {
    const trimmedDuration = clip.trimEndFrame - clip.trimStartFrame;
    const from = clips
      .slice(0, i)
      .reduce((acc, c) => acc + (c.trimEndFrame - c.trimStartFrame), 0);
    return { clip, from, duration: trimmedDuration };
  });

  const totalDuration = clipSegments.reduce((acc, s) => acc + s.duration, 0);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {clipSegments.map(({ clip, from, duration }, i) => (
        <Sequence key={clip.fileId + i} from={from} durationInFrames={duration}>
          <ClipSegment clip={clip} fps={fps} />
        </Sequence>
      ))}

      {title ? (
        <Sequence from={0} durationInFrames={Math.min(90, totalDuration)}>
          <TitleCard title={title} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

const ClipSegment: React.FC<{
  clip: z.infer<typeof ClipSchema>;
  fps: number;
}> = ({ clip }) => {
  return (
    <AbsoluteFill>
      <Video
        src={clip.proxyUrl}
        startFrom={clip.trimStartFrame}
        endAt={clip.trimEndFrame}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {clip.caption ? <CaptionOverlay text={clip.caption} /> : null}
    </AbsoluteFill>
  );
};
