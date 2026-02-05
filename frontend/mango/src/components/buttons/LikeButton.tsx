type Props = {
  active: boolean;
  onToggle: (next: boolean) => void;
  size?: number;
  className?: string;
  stopPropagation?: boolean;
  disabled?: boolean;

  count?: number;
  showCount?: boolean; // 경매찜 false, 댓글좋아요 true
};

const countFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function LikeButton({
  active,
  onToggle,
  size = 32,
  className = "",
  stopPropagation = true,
  disabled = false,
  count,
  showCount = false,
}: Props) {
  const src = active
    ? "/icons/like/likeFill.svg"
    : "/icons/like/likeStroke.svg";

  const iconSize = Math.round(size * 0.6);


  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "좋아요 해제" : "좋아요"}
      disabled={disabled}
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation();
        if (disabled) return;
        onToggle(!active);
      }}
      className={[
        // ✅ 세로 정렬
        "inline-flex flex-col items-center justify-center shrink-0",
        "rounded-full transition active:scale-90",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      ].join(" ")}
      // ✅ 높이/패딩 고정 (밀림 방지)
      style={{
        minHeight: size,
        padding: "0 8px",
      }}
    >
      <img
        src={src}
        alt=""
        width={iconSize}
        height={iconSize}
        draggable={false}
      />

      {showCount && (
        <span
          className={[
            "mt-0.5 text-[10px] font-semibold leading-none",
            typeof count === "number" && count > 0
              ? "text-rose-500"
              : "text-transparent pointer-events-none select-none",
          ].join(" ")}
        >
          {typeof count === "number" && count > 0
            ? countFormatter.format(count)
            : "0"}
        </span>
      )}
    </button>
  );
}
