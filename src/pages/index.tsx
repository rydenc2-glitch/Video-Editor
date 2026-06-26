import { Player } from "@remotion/player";
import type { NextPage } from "next";
import Head from "next/head";
import React, { useCallback, useMemo, useState } from "react";
import {
  COMP_NAME,
  ClipType,
  CompositionPropsType,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "../../types/constants";
import { ClipTimeline } from "../components/ClipTimeline";
import { DriveBrowser } from "../components/DriveBrowser";
import { useRendering } from "../helpers/use-rendering";
import { ReelMain } from "../remotion/ReelComp/Main";

const Home: NextPage = () => {
  const [clips, setClips] = useState<ClipType[]>([]);
  const [title, setTitle] = useState("");
  const [tab, setTab] = useState<"browse" | "timeline">("browse");

  const inputProps: CompositionPropsType = useMemo(
    () => ({ clips, title }),
    [clips, title],
  );

  const totalFrames = useMemo(
    () =>
      clips.reduce((acc, c) => acc + (c.trimEndFrame - c.trimStartFrame), 0) || 300,
    [clips],
  );

  const { renderMedia, state, undo } = useRendering(COMP_NAME, inputProps);

  const addClip = useCallback((clip: ClipType) => {
    setClips((prev) => [...prev, clip]);
    setTab("timeline");
  }, []);

  const removeClip = useCallback((index: number) => {
    setClips((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const moveClip = useCallback((index: number, direction: "up" | "down") => {
    setClips((prev) => {
      const next = [...prev];
      const swap = direction === "up" ? index - 1 : index + 1;
      [next[index], next[swap]] = [next[swap], next[index]];
      return next;
    });
  }, []);

  const updateCaption = useCallback((index: number, caption: string) => {
    setClips((prev) =>
      prev.map((c, i) => (i === index ? { ...c, caption } : c)),
    );
  }, []);

  const updateTrim = useCallback(
    (index: number, startFrame: number, endFrame: number) => {
      setClips((prev) =>
        prev.map((c, i) =>
          i === index ? { ...c, trimStartFrame: startFrame, trimEndFrame: endFrame } : c,
        ),
      );
    },
    [],
  );

  return (
    <div style={styles.page}>
      <Head>
        <title>Reel Editor</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header style={styles.header}>
        <h1 style={styles.logo}>🎬 Reel Editor</h1>
        <p style={styles.tagline}>Create social media reels from Google Drive footage</p>
      </header>

      <div style={styles.layout}>
        {/* Left panel */}
        <div style={styles.sidebar}>
          <div style={styles.tabs}>
            <button
              style={{ ...styles.tab, ...(tab === "browse" ? styles.tabActive : {}) }}
              onClick={() => setTab("browse")}
            >
              Browse Drive
            </button>
            <button
              style={{ ...styles.tab, ...(tab === "timeline" ? styles.tabActive : {}) }}
              onClick={() => setTab("timeline")}
            >
              Timeline{clips.length > 0 ? ` (${clips.length})` : ""}
            </button>
          </div>

          <div style={styles.panelBody}>
            {tab === "browse" ? (
              <DriveBrowser onAddClip={addClip} />
            ) : (
              <ClipTimeline
                clips={clips}
                onRemove={removeClip}
                onMove={moveClip}
                onUpdateCaption={updateCaption}
                onTrim={updateTrim}
              />
            )}
          </div>
        </div>

        {/* Right panel — preview + render */}
        <div style={styles.main}>
          <div style={styles.titleRow}>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reel title (optional)"
              style={styles.titleInput}
            />
          </div>

          <div style={styles.playerWrap}>
            <Player
              component={ReelMain}
              inputProps={inputProps}
              durationInFrames={totalFrames}
              fps={VIDEO_FPS}
              compositionHeight={VIDEO_HEIGHT}
              compositionWidth={VIDEO_WIDTH}
              style={styles.player}
              controls
              loop
              initiallyMuted
            />
          </div>

          <div style={styles.renderSection}>
            {state.status === "init" || state.status === "invoking" || state.status === "error" ? (
              <>
                <button
                  onClick={renderMedia}
                  disabled={clips.length === 0 || state.status === "invoking"}
                  style={{
                    ...styles.renderBtn,
                    opacity: clips.length === 0 || state.status === "invoking" ? 0.5 : 1,
                  }}
                >
                  {state.status === "invoking" ? "Starting render..." : "Render Reel →"}
                </button>
                {clips.length === 0 && (
                  <p style={styles.renderHint}>Add at least one clip to render.</p>
                )}
                {state.status === "error" && (
                  <p style={styles.errorText}>{state.error.message}</p>
                )}
              </>
            ) : null}

            {state.status === "rendering" && (
              <div style={styles.progressWrap}>
                <div style={styles.progressBar}>
                  <div
                    style={{ ...styles.progressFill, width: `${state.progress * 100}%` }}
                  />
                </div>
                <p style={styles.progressText}>
                  Rendering… {Math.round(state.progress * 100)}%
                </p>
              </div>
            )}

            {state.status === "done" && (
              <div style={styles.doneWrap}>
                <a href={state.url} download="reel.mp4" style={styles.downloadBtn}>
                  ↓ Download Reel
                </a>
                <button onClick={undo} style={styles.undoBtn}>
                  Start over
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "var(--geist-background)",
    color: "var(--geist-foreground)",
    fontFamily: "sans-serif",
  },
  header: {
    padding: "24px 32px 16px",
    borderBottom: "1px solid var(--geist-border)",
  },
  logo: { margin: 0, fontSize: 24, fontWeight: 800 },
  tagline: { margin: "4px 0 0", fontSize: 14, color: "#888" },
  layout: {
    display: "flex",
    height: "calc(100vh - 90px)",
    overflow: "hidden",
  },
  sidebar: {
    width: 360,
    borderRight: "1px solid var(--geist-border)",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
  },
  tabs: {
    display: "flex",
    borderBottom: "1px solid var(--geist-border)",
  },
  tab: {
    flex: 1,
    padding: "12px 8px",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontWeight: 500,
    fontSize: 14,
    color: "#888",
    borderBottom: "2px solid transparent",
  },
  tabActive: {
    color: "var(--geist-foreground)",
    borderBottom: "2px solid var(--geist-foreground)",
  },
  panelBody: {
    flex: 1,
    overflowY: "auto",
    padding: 16,
  },
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    padding: 24,
    gap: 16,
    overflowY: "auto",
  },
  titleRow: { display: "flex", gap: 12 },
  titleInput: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: 8,
    border: "1px solid var(--geist-border)",
    background: "var(--geist-background)",
    color: "var(--geist-foreground)",
    fontSize: 16,
    fontWeight: 600,
  },
  playerWrap: {
    borderRadius: 12,
    overflow: "hidden",
    boxShadow: "0 4px 40px rgba(0,0,0,0.2)",
    maxWidth: 320,
    alignSelf: "center",
    width: "100%",
  },
  player: { width: "100%" },
  renderSection: { display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" },
  renderBtn: {
    padding: "12px 28px",
    borderRadius: 8,
    border: "none",
    background: "var(--geist-foreground)",
    color: "var(--geist-background)",
    fontWeight: 700,
    fontSize: 16,
    cursor: "pointer",
  },
  renderHint: { margin: 0, fontSize: 13, color: "#888" },
  errorText: { margin: 0, fontSize: 13, color: "#e00" },
  progressWrap: { width: "100%", maxWidth: 400 },
  progressBar: {
    height: 8,
    borderRadius: 4,
    background: "var(--geist-border)",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "var(--geist-foreground)",
    borderRadius: 4,
    transition: "width 0.3s ease",
  },
  progressText: { margin: "8px 0 0", fontSize: 13, color: "#888" },
  doneWrap: { display: "flex", gap: 12, alignItems: "center" },
  downloadBtn: {
    padding: "12px 28px",
    borderRadius: 8,
    background: "#22c55e",
    color: "#fff",
    fontWeight: 700,
    fontSize: 16,
    textDecoration: "none",
  },
  undoBtn: {
    padding: "12px 20px",
    borderRadius: 8,
    border: "1px solid var(--geist-border)",
    background: "transparent",
    color: "var(--geist-foreground)",
    cursor: "pointer",
    fontSize: 14,
  },
};
