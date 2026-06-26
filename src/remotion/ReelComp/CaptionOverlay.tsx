import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";

export const CaptionOverlay: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "0 48px 160px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          opacity,
          backgroundColor: "rgba(0,0,0,0.6)",
          borderRadius: 12,
          padding: "16px 24px",
          maxWidth: "100%",
        }}
      >
        <p
          style={{
            color: "#fff",
            fontSize: 52,
            fontWeight: 700,
            textAlign: "center",
            margin: 0,
            lineHeight: 1.3,
            fontFamily: "sans-serif",
            textShadow: "0 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          {text}
        </p>
      </div>
    </AbsoluteFill>
  );
};
