import BuyIcon from "../../assets/buy.svg";
import ByeIcon from "../../assets/bye.svg";
import { normalizeUrl, handleImgError, emptyImagePng } from "../../utils/urlUtils";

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
  /** 미디어 처리 중 여부 */
  isPending?: boolean;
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
  type?: "buy" | "bye";
};

export default function BoardPostCard({
  post,
  onClick,
  children,
  headerSlot,
  footerSlot,
  className = "",
  variant = "block",
  type = "buy",
}: Props) {
  const clickable = !!onClick;
  const defaultImg = type === "bye" ? ByeIcon : BuyIcon;

  // ======================= LIST VARIANT (리스트 모양) =======================
  if (variant === "list") {
    return (
      <article
        className={[
          "flex items-center gap-4",
          "bg-white",
          "py-4 px-4 md:px-6 min-h-34 group",
          clickable ? "cursor-pointer" : "",
          className,
        ].join(" ")}
        onClick={() => onClick?.(post)}
        role={clickable ? "button" : undefined}
      >
        {/* 썸네일 */}
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-grayscale-light/30">
          <img
            src={normalizeUrl(post.img, post.isPending ? emptyImagePng : defaultImg)}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => handleImgError(e, defaultImg)}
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

          <div className="flex items-start justify-between gap-2 overflow-hidden">
            <div className="min-w-0 overflow-hidden">
              <div className="text-xs text-grayscale-default/70 mb-0.5">
                {post.writer?.nickname || "알 수 없음"}
              </div>
              <div className="text-base md:text-sm font-semibold truncate max-w-[280px] lg:max-w-none">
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
        "overflow-hidden bg-white h-full flex flex-col group",
        clickable ? "cursor-pointer" : "",
        className,
      ].join(" ")}
      onClick={() => onClick?.(post)}
      role={clickable ? "button" : undefined}
    >
      <div className="aspect-square bg-black shrink-0 rounded-lg overflow-hidden">
        <img
          src={normalizeUrl(post.img, post.isPending ? emptyImagePng : defaultImg)}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => handleImgError(e, defaultImg)}
        />
      </div>

      <div className="flex flex-1 flex-col pt-3 text-left">
        <div className="text-xs text-grayscale-default/60 mb-1">
          {post.writer?.nickname || "알 수 없음"}
        </div>
        {/* 1. 제목 (크게, 2줄) */}
        <div className="mb-2 truncate break-all text-lg font-bold leading-tight text-grayscale-dark">
          {post.title}
        </div>

        {/* 2. 카테고리 / 작성일자 (한 줄) */}
        <div className="mt-auto flex items-center gap-2 text-xs text-grayscale-default">
          <span className="font-medium text-grayscale-default/80">
            # {post.categoryName || "기타"}
          </span>
          <span className="h-2.5 w-[1px] bg-grayscale-light"></span>
          <span className="text-grayscale-default/60">
            {post.created_at
              ? new Date(post.created_at).toLocaleDateString()
              : ""}
          </span>
        </div>
      </div>
    </article>
  );
}
