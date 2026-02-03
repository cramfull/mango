import { useSnap } from "../../hooks/useSnap";
import { Link } from "react-router-dom";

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
              {snap.content?.thumbnail?.mediaUrl ? (
                <img
                  src={`https://${snap.content.thumbnail.mediaUrl}`}
                  alt={snap.content.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-neutral-400">
                  No Preview
                </div>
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
