type Props = {
  dir: "left" | "right";
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  variant?: "floating" | "inline";
  inset?: boolean;
};

export default function ArrowButton({
  dir,
  onClick,
  className = "",
  ariaLabel,
  variant = "inline",
  inset = false,
}: Props) {
  const isLeft = dir === "left";

  const base = "flex items-center justify-center select-none";
  const icon = "text-lg leading-none";

  const floatingPos = inset
    ? isLeft
      ? "left-0"
      : "right-0"
    : isLeft
      ? "-left-5"
      : "-right-5";

  const variantStyle =
    variant === "floating"
      ? [
          "absolute top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full",
          floatingPos,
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
