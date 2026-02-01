import { useEffect, useRef, useState } from "react";

type Props = {
  title: string;
  categoryName?: string;
  authorNickname: string;
  avatarUrl?: string;
  createdAt: string;
  isOwner: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

export default function BoardDetailHeader({
  title,
  categoryName,
  authorNickname,
  avatarUrl,
  createdAt,
  isOwner,
  onEdit,
  onDelete,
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
    <div className="w-full">
      {/* 상단: 제목 + 메뉴 */}
      <div className="flex items-start justify-between gap-3 mt-5">
        <div className="text-xl font-extrabold text-grayscale-dark wrap-break-words">
          {title}
        </div>

        {isOwner && (
          <div className="relative shrink-0" ref={boxRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="p-2 rounded-md hover:bg-grayscale-light/40"
              aria-label="게시글 메뉴"
            >
              {/* 점점점 아이콘 */}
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
      </div>

      {/* 태그(카테고리) */}
      {categoryName && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-grayscale-light/40 px-3 py-1 text-xs font-extrabold text-grayscale-dark/70">
            {categoryName}
          </span>
        </div>
      )}

      {/* 작성자 라인 */}
      <div className="mt-2 flex items-center gap-2 text-sm font-medium text-grayscale-dark/60">
        <img
          src={avatarUrl}
          alt=""
          className="h-6 w-6 rounded-full object-cover"
          draggable={false}
        />
        <span className="font-bold text-grayscale-dark/80">
          {authorNickname}
        </span>
        <span className="text-grayscale-dark/30">·</span>
        <span>{new Date(createdAt).toLocaleString()}</span>
      </div>
    </div>
  );
}
