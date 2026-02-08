import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import LikeButton from "../buttons/LikeButton";
import { normalizeUrl, handleAvatarError } from "../../utils/urlUtils";

type Props = {
  title: string;
  categoryName?: string;
  freshness?: number;
  isReady: boolean;
  viewCount: number;
  likeCount: number;
  reminderCount: number;
  sellerNickname: string;
  sellerAvatarUrl?: string;
  sellerId: number;
  isOwner: boolean;
  isLiked: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggleLike: () => void;
};

export default function AuctionDetailHeader({
  title,
  categoryName,
  freshness,
  isReady,
  viewCount,
  likeCount,
  reminderCount,
  sellerNickname,
  sellerAvatarUrl,
  sellerId,
  isOwner,
  isLiked,
  onEdit,
  onDelete,
  onToggleLike,
}: Props) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className="w-full px-6 lg:px-3">
      {/* 상단: 카테고리 + 제목 + 메뉴 */}
      <div className="flex flex-col text-left gap-1 mt-5">
        <p className="font-light text-sm text-grayscale-default">
          {categoryName || "카테고리"}
        </p>
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold flex-1 min-w-0 break-all">
            {title}
          </h1>

          <div className="flex gap-1 items-center shrink-0">
            {isOwner && isReady && (
              <div className="relative shrink-0" ref={boxRef}>
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  className="p-2 rounded-md hover:bg-grayscale-light/40"
                  aria-label="경매 메뉴"
                >
                  <span className="text-xl leading-none">⋯</span>
                </button>

                {open && (
                  <div className="absolute right-0 mt-2 w-28 overflow-hidden rounded-md border border-grayscale-light bg-white shadow-lg z-10">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onEdit();
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-grayscale-light/30"
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        onDelete();
                      }}
                      className="w-full px-3 py-2 text-left text-sm text-red-500 hover:bg-grayscale-light/30"
                    >
                      삭제
                    </button>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-end gap-1">
              <div className="flex flex-col items-end text-2xl font-bold text-secondary-accent">
                <span className="text-sm font-normal">신선도</span>
                <p>{`${freshness}%`}</p>
              </div>
              <LikeButton
                active={isLiked}
                onToggle={onToggleLike}
                size={36}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 판매자 통계 라인 */}
      <div className="mt-4 pb-4 flex items-center justify-between border-b border-grayscale-border">
        <Link
          to={`/user/${sellerId}`}
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-full overflow-hidden bg-grayscale-light">
            <img
              src={normalizeUrl(sellerAvatarUrl, "/icons/user/defaultProfile.svg")}
              alt="seller"
              className="w-full h-full object-cover"
              onError={handleAvatarError}
            />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-grayscale-dark group-hover:underline">
              {sellerNickname}
            </p>
            <p className="text-xs text-grayscale-default">판매자</p>
          </div>
        </Link>

        {/* 통계 정보 */}
        <div className="flex gap-2 text-xs text-grayscale-default font-medium">
          <div className="flex items-center gap-0.5">
            <img src="/icons/common/eyeIconSmall.svg" alt="조회수" className="w-4 h-4" />
            <span className="text-sm text-grayscale-warm">{viewCount}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <img src="/icons/common/heartIcon.svg" alt="찜" className="w-3.5 h-3.5" />
            <span className="text-sm text-grayscale-warm">{likeCount}</span>
          </div>
          <div className="flex items-center gap-0.5">
            <img src="/icons/noti/aucNotiIcon.svg" alt="알림" className="w-3.5 h-3.5" />
            <span className="text-sm text-grayscale-warm">{reminderCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
