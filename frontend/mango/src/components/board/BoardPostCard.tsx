import React from "react";

export type CommunityPost = {
  id: number;
  title: string;
  img?: string;
  created_at?: string;
  view_count?: number;
  categoryId?: number | null;
  categoryName?: string | null;
  popularityScore?: number;
  tags?: string[];
  writer?: { 
    id: number;
    nickname: string;
    profileImage?: string;
  };
};

type Variant = "block" | "list";

type Props = {
  post: CommunityPost;

  /** 클릭 (상세로 이동 등) */
  onClick?: (post: CommunityPost) => void;

  /** 오른쪽 액션 영역 (VoteButton 등) */
  children?: React.ReactNode;

  /** 상단/하단 확장 슬롯 */
  headerSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;

  className?: string;

  /** block: 홈/그리드 카드, list: 마이페이지/리스트 행 */
  variant?: Variant;
};

export default function BoardPostCard({
  post,
  onClick,
  children,
  headerSlot,
  footerSlot,
  className = "",
  variant = "block",
}: Props) {
  const clickable = !!onClick;

  // ======================= LIST VARIANT (리스트 모양) =======================
  if (variant === "list") {
    return (
      <article
        className={[
          "w-full flex items-center gap-4",
          "bg-white",
          "py-4 px-4 md:px-6",
          clickable ? "cursor-pointer" : "",
          className,
        ].join(" ")}
        onClick={() => onClick?.(post)}
        role={clickable ? "button" : undefined}
      >
        {/* 썸네일 */}
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-grayscale-light/30">
          <img
            src={post.img || "/mango.svg"}
            alt={post.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* 본문 */}
        <div className="min-w-0 flex-1 text-left">
          {/* 상단 슬롯 (태그/카테고리 등) */}
          {headerSlot ? (
            <div className="mb-1 flex justify-start">
              {headerSlot}
            </div>
          ) : null}

          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-base md:text-sm font-semibold truncate">
                {post.title}
              </div>
            </div>

            {/* 우측 액션(children) */}
            {children ? (
              <div
                className="shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                {children}
              </div>
            ) : null}
          </div>

          {footerSlot ? (
            <div className="mt-2 flex justify-end">{footerSlot}</div>
          ) : null}
        </div>
      </article>
    );
  }

  // ======================= BLOCK VARIANT (기존 카드 UI) =======================
  return (
    <article
      className={[
        "rounded-md border border-grayscale-light overflow-hidden bg-white",
        clickable ? "cursor-pointer" : "",
        className,
      ].join(" ")}
      onClick={() => onClick?.(post)}
      role={clickable ? "button" : undefined}
    >
      <div className="aspect-4/3 bg-grayscale-light/30">
        <img
          src={post.img || "/mango.svg"}
          alt={post.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-3">
        {headerSlot ? <div className="mb-2">{headerSlot}</div> : null}

        <div className="flex items-end justify-between gap-2">
          <div className="text-sm font-semibold truncate">{post.title}</div>

          {children ? (
            <div
              className="shrink-0"
              onClick={(e) => {
                e.stopPropagation();
              }}
            >
              {children}
            </div>
          ) : null}
        </div>

        {footerSlot ? <div className="mt-2">{footerSlot}</div> : null}
      </div>
    </article>
  );
}
