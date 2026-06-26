import React, { useCallback, useEffect, useState } from "react";
import { ClipType } from "../../types/constants";

type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  size: string;
  thumbnailLink?: string;
  videoMediaMetadata?: { durationMillis?: string; width?: number; height?: number };
};

type Props = {
  onAddClip: (clip: ClipType) => void;
};

export const DriveBrowser: React.FC<Props> = ({ onAddClip }) => {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);

  const fetchFiles = useCallback(async (q = "", pageToken?: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("query", q);
      if (pageToken) params.set("pageToken", pageToken);
      const res = await fetch(`/api/drive/files?${params}`);
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      const data = await res.json();
      setAuthed(true);
      setFiles((prev) => (pageToken ? [...prev, ...data.files] : data.files));
      setNextPageToken(data.nextPageToken);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFiles([]);
    fetchFiles(query);
  };

  const handleAddClip = (file: DriveFile) => {
    const durationMs = Number(file.videoMediaMetadata?.durationMillis ?? 10000);
    const durationFrames = Math.round((durationMs / 1000) * 30);
    const proxyUrl = `/api/drive/proxy?fileId=${file.id}`;
    onAddClip({
      fileId: file.id,
      proxyUrl,
      durationInFrames: durationFrames,
      trimStartFrame: 0,
      trimEndFrame: durationFrames,
      caption: "",
    });
  };

  if (authed === false) {
    return (
      <div style={styles.authBox}>
        <p style={styles.authText}>Connect your Google Drive to browse footage.</p>
        <a href="/api/drive/auth" style={styles.authBtn}>
          Connect Google Drive
        </a>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSearch} style={styles.searchRow}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search videos..."
          style={styles.searchInput}
        />
        <button type="submit" style={styles.searchBtn}>
          Search
        </button>
      </form>

      {loading && files.length === 0 ? (
        <p style={styles.hint}>Loading...</p>
      ) : files.length === 0 ? (
        <p style={styles.hint}>No video files found.</p>
      ) : (
        <div style={styles.grid}>
          {files.map((file) => (
            <div key={file.id} style={styles.card}>
              {file.thumbnailLink ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={file.thumbnailLink} alt={file.name} style={styles.thumb} />
              ) : (
                <div style={styles.thumbPlaceholder}>▶</div>
              )}
              <div style={styles.cardBody}>
                <p style={styles.fileName} title={file.name}>
                  {file.name}
                </p>
                <p style={styles.fileMeta}>
                  {formatDuration(Number(file.videoMediaMetadata?.durationMillis ?? 0))}
                </p>
                <button onClick={() => handleAddClip(file)} style={styles.addBtn}>
                  + Add clip
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {nextPageToken && (
        <button
          onClick={() => fetchFiles(query, nextPageToken)}
          style={styles.loadMore}
          disabled={loading}
        >
          {loading ? "Loading..." : "Load more"}
        </button>
      )}
    </div>
  );
};

function formatDuration(ms: number) {
  const s = Math.round(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: "flex", flexDirection: "column", gap: 12 },
  authBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 16,
    padding: 32,
    border: "1px solid var(--geist-border)",
    borderRadius: 8,
  },
  authText: { margin: 0, color: "var(--geist-foreground)" },
  authBtn: {
    background: "#4285F4",
    color: "#fff",
    padding: "10px 20px",
    borderRadius: 6,
    textDecoration: "none",
    fontWeight: 600,
  },
  searchRow: { display: "flex", gap: 8 },
  searchInput: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: 6,
    border: "1px solid var(--geist-border)",
    fontSize: 14,
    background: "var(--geist-background)",
    color: "var(--geist-foreground)",
  },
  searchBtn: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "none",
    background: "var(--geist-foreground)",
    color: "var(--geist-background)",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: 12,
  },
  card: {
    border: "1px solid var(--geist-border)",
    borderRadius: 8,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  thumb: { width: "100%", aspectRatio: "16/9", objectFit: "cover" },
  thumbPlaceholder: {
    width: "100%",
    aspectRatio: "16/9",
    background: "#222",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 28,
    color: "#888",
  },
  cardBody: { padding: 8, display: "flex", flexDirection: "column", gap: 4 },
  fileName: {
    margin: 0,
    fontSize: 12,
    fontWeight: 600,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  fileMeta: { margin: 0, fontSize: 11, color: "#888" },
  addBtn: {
    marginTop: 4,
    padding: "4px 8px",
    borderRadius: 4,
    border: "1px solid var(--geist-border)",
    background: "transparent",
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 600,
    color: "var(--geist-foreground)",
  },
  hint: { color: "#888", fontSize: 14, margin: 0 },
  loadMore: {
    padding: "8px 16px",
    borderRadius: 6,
    border: "1px solid var(--geist-border)",
    background: "transparent",
    cursor: "pointer",
    fontSize: 14,
    color: "var(--geist-foreground)",
  },
};
