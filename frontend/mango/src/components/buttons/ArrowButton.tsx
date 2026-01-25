type Props = {
  dir: "left" | "right";
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  variant?: "floating" | "inline";
};

export default function ArrowButton({
  dir,
  onClick,
  className = "",
  ariaLabel,
  variant = "inline",
}: Props) {
  const isLeft = dir === "left";

  const base = "flex items-center justify-center select-none";
  const icon = "text-lg leading-none";

  const variantStyle =
    variant === "floating"
      ? [
          "absolute top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full",
          "border border-grayscale-light bg-white",
          isLeft ? "-left-5" : "-right-5",
          "hidden md:flex",
        ].join(" ")
      : "h-6 w-6 text-black/40";

  return (
    <button
      type="button"
      aria-label={ariaLabel ?? (isLeft ? "이전" : "다음")}
      onClick={onClick}
      className={[base, variantStyle, className].join(" ")}
    >
      <span className={icon}>{isLeft ? "‹" : "›"}</span>
    </button>
  );
}
