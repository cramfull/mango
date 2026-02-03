import { useRef, useEffect, useState } from "react";
import { useSnap } from "../../hooks/useSnap";
import { Link } from "react-router-dom";
import { normalizeUrl } from "../../utils/urlUtils";
import VideoPlayer from "../carousel/VideoPlayer";

const SnapCard = () => {
  const { snapList, isSnapsLoading } = useSnap();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!snapList || snapList.length === 0 || isHovered) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        // Calculate the next scroll position
        const maxScroll = scrollWidth - clientWidth;
        const cardWidth = 144 + 16; // w-36 (144px) + gap-4 (16px)

        if (scrollLeft >= maxScroll - 5) {
          // Reset to start if near end
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: cardWidth, behavior: "smooth" });
        }
      }
    }, 3000); // Scroll every 3 seconds

    return () => clearInterval(interval);
  }, [snapList, isHovered]);

  if (isSnapsLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide w-full">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex-none w-36 md:w-44">
            <div className="aspect-[3/4.2] bg-neutral-200 rounded-lg mb-2 animate-pulse" />
            <div className="h-4 bg-neutral-100 rounded w-3/4 animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide w-full snap-x snap-mandatory"
    >
      {snapList?.map((snap, index) => {
        const itemId =
          snap.type === "AUCTION"
            ? (snap.content as any)?.id
            : (snap.content as any)?.boardId;

        return (
          <Link
            key={`${snap.type}-${itemId || index}`}
            to="/snap" // Link to the main snap page
            className="flex-none w-36 md:w-44 group snap-start"
          >
            <div className="relative aspect-[3/4.2] overflow-hidden rounded-lg bg-neutral-200 mb-2">
              {snap.content?.thumbnail?.type === "VIDEO" && snap.content.thumbnail.mediaUrl ? (
                <VideoPlayer
                  src={normalizeUrl(snap.content.thumbnail.mediaUrl)}
                  type={snap.content.thumbnail.mediaUrl.endsWith(".m3u8") ? "m3u8" : "mp4"}
                  muted={true}
                  hideControls={true}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={normalizeUrl(snap.content?.thumbnail?.mediaUrl)}
                  alt={snap.content?.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </div>
            <p className="text-sm text-grayscale-dark font-medium truncate">
              {snap.content?.title || "제목이 들어갑니다."}
            </p>
          </Link>
        );
      })}
    </div>
  );
};

export default SnapCard;
