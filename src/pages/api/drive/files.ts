import { google } from "googleapis";
import type { NextApiRequest, NextApiResponse } from "next";

function getTokensFromCookie(req: NextApiRequest) {
  const raw = req.cookies["drive_tokens"];
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw));
  } catch {
    return null;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const tokens = getTokensFromCookie(req);
  if (!tokens) return res.status(401).json({ error: "Not authenticated" });

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI,
  );
  oauth2Client.setCredentials(tokens);

  const drive = google.drive({ version: "v3", auth: oauth2Client });

  const { pageToken, query } = req.query;

  const response = await drive.files.list({
    q: `mimeType contains 'video/' and trashed = false${query ? ` and name contains '${String(query).replace(/'/g, "\\'")}'` : ""}`,
    fields:
      "nextPageToken, files(id, name, mimeType, size, videoMediaMetadata, thumbnailLink, modifiedTime)",
    orderBy: "modifiedTime desc",
    pageSize: 30,
    pageToken: typeof pageToken === "string" ? pageToken : undefined,
  });

  res.json({
    files: response.data.files ?? [],
    nextPageToken: response.data.nextPageToken ?? null,
  });
}
