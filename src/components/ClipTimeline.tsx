import React from "react";
import { ClipType } from "../../types/constants";

type Props = {
  clips: ClipType[];
  onRemove: (index: number) => void;
  onMove: (index: number, direction: "up" | "down") => void;
  onUpdateCaption: (index: number, caption: string) => void;
  onTrim: (index: number, startFrame: number, endFrame: number) => void;
};

export const ClipTimeline: React.FC<Props> = ({
  clips,
  onRemove,
  onMove,
  onUpdateCaption,
  onTrim,
}) => {
  if (clips.length === 0) {
    return (
      <div style={styles.empty}>
        <span style={styles.emptyIcon}>🎬</span>
        <p style={styles.emptyText}>Add clips from your Drive to get started.</p>
      </div>
    );
  }

  const totalFrames = clips.reduce(
    (acc, c) => acc + (c.trimEndFrame - c.trimStartFrame),
    0,
  );
  const totalSecs = (totalFrames / 30).toFixed(1);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerText}>
          {clips.length} clip{clips.length !== 1 ? "s" : ""} · {totalSecs}s total
        </span>
      </div>

      <div style={styles.list}>
        {clips.map((clip, i) => {
          const clipDurSec = ((clip.trimEndFrame - clip.trimStartFrame) / 30).toFixed(1);
          const maxTrimEnd = clip.durationInFrames;

          return (
            <div key={clip.fileId + i} style={styles.clipRow}>
              <div style={styles.clipIndex}>{i + 1}</div>

              <div style={styles.clipBody}>
                <p style={styles.clipName}>Clip {i + 1}</p>
                <p style={styles.clipMeta}>
                  {clipDurSec}s (frames {clip.trimStartFrame}–{clip.trimEndFrame})
                </p>

                <div style={styles.trimRow}>
                  <label style={styles.label}>Trim start (frames)</label>
                  <input
                    type="number"
                    min={0}
                    max={clip.trimEndFrame - 1}
                    value={clip.trimStartFrame}
                    onChange={(e) =>
                      onTrim(i, Number(e.target.value), clip.trimEndFrame)
                    }
                    style={styles.trimInput}
                  />
                  <label style={styles.label}>End</label>
                  <input
                    type="number"
                    min={clip.trimStartFrame + 1}
                    max={maxTrimEnd}
                    value={clip.trimEndFrame}
                    onChange={(e) =>
                      onTrim(i, clip.trimStartFrame, Number(e.target.value))
                    }
                    style={styles.trimInput}
                  />
                </div>

                <input
                  value={clip.caption ?? ""}
                  onChange={(e) => onUpdateCaption(i, e.target.value)}
                  placeholder="Caption (optional)"
                  style={styles.captionInput}
                />
              </div>

              <div style={styles.actions}>
                <button
                  disabled={i === 0}
                  onClick={() => onMove(i, "up")}
                  style={styles.moveBtn}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  disabled={i === clips.length - 1}
                  onClick={() => onMove(i, "down")}
                  style={styles.moveBtn}
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  onClick={() => onRemove(i)}
                  style={styles.removeBtn}
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: 0 },
  header: {
    padding: "8px 0",
    borderBottom: "1px solid var(--geist-border)",
    marginBottom: 8,
  },
  headerText: { fontSize: 13, color: "#888", fontWeight: 500 },
  list: { display: "flex", flexDirection: "column", gap: 8 },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "32px 16px",
    border: "2px dashed var(--geist-border)",
    borderRadius: 8,
    gap: 8,
  },
  emptyIcon: { fontSize: 32 },
  emptyText: { margin: 0, color: "#888", fontSize: 14, textAlign: "center" },
  clipRow: {
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    padding: 12,
    border: "1px solid var(--geist-border)",
    borderRadius: 8,
    background: "var(--geist-background)",
  },
  clipIndex: {
    width: 28,
    height: 28,
    borderRadius: "50%",
    background: "var(--geist-foreground)",
    color: "var(--geist-background)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 12,
    fontWeight: 700,
    flexShrink: 0,
  },
  clipBody: { flex: 1, display: "flex", flexDirection: "column", gap: 6 },
  clipName: { margin: 0, fontWeight: 600, fontSize: 14 },
  clipMeta: { margin: 0, fontSize: 12, color: "#888" },
  trimRow: { display: "flex", alignItems: "center", gap: 8 },
  label: { fontSize: 11, color: "#888" },
  trimInput: {
    width: 72,
    padding: "4px 8px",
    borderRadius: 4,
    border: "1px solid var(--geist-border)",
    background: "var(--geist-background)",
    color: "var(--geist-foreground)",
    fontSize: 12,
  },
  captionInput: {
    width: "100%",
    padding: "6px 10px",
    borderRadius: 4,
    border: "1px solid var(--geist-border)",
    background: "var(--geist-background)",
    color: "var(--geist-foreground)",
    fontSize: 13,
    boxSizing: "border-box",
  },
  actions: { display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 },
  moveBtn: {
    padding: "4px 8px",
    borderRadius: 4,
    border: "1px solid var(--geist-border)",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    color: "var(--geist-foreground)",
  },
  removeBtn: {
    padding: "4px 8px",
    borderRadius: 4,
    border: "1px solid #e00",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    color: "#e00",
  },
};
