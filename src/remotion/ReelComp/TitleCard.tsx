import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export const TitleCard: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 20 } });
  const exit = interpolate(frame, [durationInFrames - 20, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = Math.min(enter, exit);
  const translateY = interpolate(enter, [0, 1], [40, 0]);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: 120,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          backgroundColor: "rgba(0,0,0,0.55)",
          borderRadius: 16,
          padding: "20px 40px",
          maxWidth: "85%",
        }}
      >
        <p
          style={{
            color: "#fff",
            fontSize: 72,
            fontWeight: 800,
            textAlign: "center",
            margin: 0,
            lineHeight: 1.2,
            fontFamily: "sans-serif",
            letterSpacing: -1,
          }}
        >
          {title}
        </p>
      </div>
    </AbsoluteFill>
  );
};
