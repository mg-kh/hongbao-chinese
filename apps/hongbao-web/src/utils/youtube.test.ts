import { describe, expect, it } from "vitest";
import {
  episodeThumbnail,
  playableVideoSrc,
  youtubeVideoId,
} from "@/utils/youtube";

const ID = "dQw4w9WgXcQ";

describe("youtubeVideoId", () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://m.youtube.com/watch?feature=share&v=${ID}&t=10`,
    `https://youtu.be/${ID}?si=abc`,
    `https://youtube.com/shorts/${ID}?feature=share`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
  ])("reads the id from %s", (url) => {
    expect(youtubeVideoId(url)).toBe(ID);
  });

  it.each([
    "https://cdn.example.com/videos/clip.mp4",
    "https://www.youtube.com/@channel",
    "",
    null,
  ])("returns null for %s", (url) => {
    expect(youtubeVideoId(url)).toBeNull();
  });
});

describe("playableVideoSrc", () => {
  it("normalises Shorts links for the player", () => {
    expect(playableVideoSrc(`https://youtube.com/shorts/${ID}`)).toBe(
      `youtube/${ID}`,
    );
  });

  it("leaves file links unchanged", () => {
    const url = "https://cdn.example.com/clip.mp4";
    expect(playableVideoSrc(url)).toBe(url);
  });
});

describe("episodeThumbnail", () => {
  it("prefers the uploaded thumbnail", () => {
    expect(
      episodeThumbnail({
        thumbnailUrl: "https://cdn.example.com/t.webp",
        videoUrl: `https://youtu.be/${ID}`,
      }),
    ).toBe("https://cdn.example.com/t.webp");
  });

  it("falls back to the YouTube poster, then to null", () => {
    expect(
      episodeThumbnail({ thumbnailUrl: null, videoUrl: `https://youtu.be/${ID}` }),
    ).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
    expect(
      episodeThumbnail({ thumbnailUrl: null, videoUrl: "https://x.com/a.mp4" }),
    ).toBeNull();
  });
});
