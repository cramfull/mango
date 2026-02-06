import { useSnap } from "../../hooks/useSnap";
import { Link } from "react-router-dom";
import { normalizeUrl, handleImgError } from "../../utils/urlUtils";
import VideoPlayer from "../carousel/VideoPlayer";

const SnapCard = () => {
  const { snapList, isSnapsLoading } = useSnap();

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

  // Duplicate the list twice for a seamless marquee loop
  const marqueeItems = snapList ? [...snapList, ...snapList] : [];

  return (
    <div className="relative w-full overflow-hidden group">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-content {
          display: flex;
          gap: 1rem;
          width: max-content;
          animation: marquee 30s linear infinite;
        }
        .group:hover .marquee-content {
          animation-play-state: paused;
        }
      `}</style>

      <div className="marquee-content py-2">
        {marqueeItems.map((snap, index) => {
          const itemId =
            snap.type === "AUCTION"
              ? (snap.content as any)?.id
              : (snap.content as any)?.boardId;

          return (
            <Link
              key={`${snap.type}-${itemId || index}-${index}`}
              to={`/snap#${snap.type}-${itemId}`}
              className="flex-none w-36 md:w-44 group/item"
            >
              <div className="relative aspect-[3/4.2] overflow-hidden rounded-lg bg-neutral-100 mb-2 border border-black/5">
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
                    className="w-full h-full object-cover transition-transform duration-300 group-hover/item:scale-105"
                    onError={handleImgError}
                  />
                )}
              </div>
              <p className="text-sm text-grayscale-dark font-medium truncate px-1">
                {snap.content?.title || "제목이 들어갑니다."}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default SnapCard;
