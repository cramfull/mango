import Hls from "hls.js";
import { useEffect, useRef } from "react";

export interface VideoPlayerProps {
  src: string;
  type: "m3u8" | "mp4" | "webm" | string;
}

const VideoPlayer = ({ src, type }: VideoPlayerProps) => {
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

  return (
    <video
      ref={videoRef}
      controls
      playsInline
      preload="metadata"
      className="w-full h-full"
      autoPlay
    />
  );
};

export default VideoPlayer;
