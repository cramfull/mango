type Props = {
  active: boolean;
  onToggle: (next: boolean) => void;
  size?: number;
  className?: string;
  stopPropagation?: boolean;
  disabled?: boolean;
};

export default function WishButton({
  active,
  onToggle,
  size = 32,
  className = "",
  stopPropagation = true,
  disabled = false,
}: Props) {
  const src = active
    ? "/icons/like/likeFill.svg"
    : "/icons/like/likeStroke.svg";

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "찜 해제" : "찜하기"}
      disabled={disabled}
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation();
        if (disabled) return;
        onToggle(!active);
      }}
      style={{ width: size, height: size }}
      className={[
        "inline-flex items-center justify-center rounded-full",
        "bg-white/20 shadow",
        "transition hover:scale-105 active:scale-95",
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
        className,
      ].join(" ")}
    >
      <img
        src={src}
        alt=""
        width={size * 0.6}
        height={size * 0.6}
        draggable={false}
      />
    </button>
  );
}
