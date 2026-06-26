import { z } from "zod";

export const COMP_NAME = "ReelComp";

export const ClipSchema = z.object({
  fileId: z.string(),
  proxyUrl: z.string(),
  durationInFrames: z.number().int().positive(),
  trimStartFrame: z.number().int().min(0),
  trimEndFrame: z.number().int().positive(),
  caption: z.string().optional(),
});

export const CompositionProps = z.object({
  clips: z.array(ClipSchema),
  title: z.string().optional(),
  music: z.boolean().optional(),
});

export type ClipType = z.infer<typeof ClipSchema>;
export type CompositionPropsType = z.infer<typeof CompositionProps>;

export const defaultReelProps: CompositionPropsType = {
  clips: [],
  title: "",
  music: false,
};

// 9:16 vertical for social reels
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;
export const DURATION_IN_FRAMES = 300;
