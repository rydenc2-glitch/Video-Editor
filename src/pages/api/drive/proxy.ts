import { google } from "googleapis";
import type { NextApiRequest, NextApiResponse } from "next";

export const config = { api: { responseLimit: false } };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { fileId } = req.query;
  if (!fileId || typeof fileId !== "string") {
    return res.status(400).json({ error: "Missing fileId" });
  }

  const raw = req.cookies["drive_tokens"];
  if (!raw) return res.status(401).json({ error: "Not authenticated" });

  let tokens: Record<string, string>;
  try {
    tokens = JSON.parse(decodeURIComponent(raw));
  } catch {
    return res.status(401).json({ error: "Invalid tokens" });
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
  oauth2Client.setCredentials(tokens);

  const drive = google.drive({ version: "v3", auth: oauth2Client });

  // Forward range header for video seeking
  const rangeHeader = req.headers.range;

  const driveRes = await drive.files.get(
    { fileId, alt: "media" },
    {
      responseType: "stream",
      headers: rangeHeader ? { Range: rangeHeader } : {},
    },
  );

  const status = (driveRes as { status?: number }).status ?? 200;
  res.setHeader("Content-Type", driveRes.headers["content-type"] ?? "video/mp4");
  res.setHeader("Accept-Ranges", "bytes");

  if (driveRes.headers["content-range"]) {
    res.setHeader("Content-Range", driveRes.headers["content-range"]);
  }
  if (driveRes.headers["content-length"]) {
    res.setHeader("Content-Length", driveRes.headers["content-length"]);
  }

  res.status(status);
  (driveRes.data as NodeJS.ReadableStream).pipe(res);
}
