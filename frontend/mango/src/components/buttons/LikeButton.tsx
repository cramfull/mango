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
  const show = showCount && typeof count === "number";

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
        "inline-flex flex-col items-center justify-center",
        "rounded-full transition active:scale-90",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      ].join(" ")}
      // ✅ 높이는 아이콘+카운트까지 고려해서 자동/최소 높이로
      style={{
        minHeight: show ? size + 14 : size,
        padding: show ? "4px 6px" : "0 8px", // showCount일 땐 위아래 여백
      }}
    >
      <img
        src={src}
        alt=""
        width={iconSize}
        height={iconSize}
        draggable={false}
      />

      {show && (
        <span className="mt-0.5 text-[11px] font-bold leading-none text-rose-500">
          {count}
        </span>
      )}
    </button>
  );
}
