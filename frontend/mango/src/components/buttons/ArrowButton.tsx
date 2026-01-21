type Props = {
  dir: "left" | "right";
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
};

export default function ArrowButton({
  dir,
  onClick,
  className = "",
  ariaLabel,
}: Props) {
  const isLeft = dir === "left";

  return (
    <button
      type="button"
      aria-label={ariaLabel ?? (isLeft ? "이전" : "다음")}
      onClick={onClick}
      className={[
        "hidden md:flex absolute top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full",
        "border border-grayscale-light bg-white",
        isLeft ? "-left-5" : "-right-5",
        className,
      ].join(" ")}
    >
      <span className="text-lg leading-none select-none">
        {isLeft ? "‹" : "›"}
      </span>
    </button>
  );
}
