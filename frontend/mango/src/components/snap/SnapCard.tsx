import { useSnap } from "../../hooks/useSnap";
import { Link } from "react-router-dom";
import { normalizeUrl } from "../../utils/urlUtils";
import VideoPlayer from "../carousel/VideoPlayer";

const SnapCard = () => {
  const { snapList, isSnapsLoading } = useSnap();

  if (isSnapsLoading) return <div className="p-4 text-center">Loading snaps...</div>;

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide w-full">
      {snapList?.map((snap, index) => {
        const itemId =
          snap.type === "AUCTION"
            ? (snap.content as any)?.id
            : (snap.content as any)?.boardId;

        return (
          <Link
            key={`${snap.type}-${itemId || index}`}
            to="/snap" // Link to the main snap page
            className="flex-none w-36 md:w-44 group"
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
