import React from "react";

export type CommunityPost = {
  id: string | number;
  title: string;
  img: string;
  tags?: string[];
};

type Props = {
  post: CommunityPost;

  /** 카드 클릭 (상세로 이동 등) */
  onClick?: (post: CommunityPost) => void;

  /** 카드 하단 오른쪽 액션 영역(기본 children로) */
  children?: React.ReactNode;

  /** 필요하면 상단/메타 영역도 확장 가능 */
  headerSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;

  className?: string;
};

export default function CommunityPostCard({
  post,
  onClick,
  children,
  headerSlot,
  footerSlot,
  className = "",
}: Props) {
  return (
    <article
      className={[
        "rounded-md border border-grayscale-light overflow-hidden bg-white",
        onClick ? "cursor-pointer" : "",
        className,
      ].join(" ")}
      onClick={() => onClick?.(post)}
    >
      <div className="aspect-4/3 bg-grayscale-light/30">
        <img
          src={post.img}
          alt={post.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-3">
        {/* 상단 슬롯: 태그/카테고리/작성자 등 */}
        {headerSlot ? <div className="mb-2">{headerSlot}</div> : null}

        {/* 제목 + 액션(기본 children) */}
        <div className="flex items-end justify-between gap-2">
          <div className="text-sm font-semibold truncate">{post.title}</div>

          {children ? (
            <div
              className="shrink-0"
              onClick={(e) => {
                // 카드 클릭과 분리하고 싶을 때(액션 버튼 클릭 시 카드 이동 방지)
                e.stopPropagation();
              }}
            >
              {children}
            </div>
          ) : null}
        </div>

        {/* 하단 슬롯: 메타/댓글수/투표율 등 */}
        {footerSlot ? <div className="mt-2">{footerSlot}</div> : null}
      </div>
    </article>
  );
}
