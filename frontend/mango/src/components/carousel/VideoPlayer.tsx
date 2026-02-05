import Hls from "hls.js";
import { useEffect, useRef } from "react";

export interface VideoPlayerProps {
  src: string;
  type: "m3u8" | "mp4" | "webm" | string;
  muted?: boolean;
  playing?: boolean;
  hideControls?: boolean;
  className?: string;
}

const VideoPlayer = ({
  src,
  type,
  muted = true, // Default to true for autoplay compatibility
  playing = false,
  hideControls = false,
  className = "w-full h-full bg-grayscale-dark",
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!videoRef.current) return;

    // HLS (Chrome, Edge 등)
    if (type === "m3u8" && Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(videoRef.current);

      return () => {
        hls.destroy();
      };
    }

    // Safari (native HLS)
    if (
      type === "m3u8" &&
      videoRef.current.canPlayType("application/vnd.apple.mpegurl")
    ) {
      videoRef.current.src = src;
    }
  }, [src, type]);

  useEffect(() => {
    if (!videoRef.current) return;

    if (playing) {
      videoRef.current.play().catch((err) => {
        if (err.name !== "AbortError") {
          console.warn("Video playback failed:", err);
        }
      });
    } else {
      videoRef.current.pause();
    }
  }, [playing]);

  return (
    <video
      ref={videoRef}
      controls={!hideControls}
      playsInline
      preload="auto"
      className={className}
      muted={muted}
      loop
    />
  );
};

export default VideoPlayer;
