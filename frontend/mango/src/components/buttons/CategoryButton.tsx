type Props = {
  label: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
};

export default function CategoryButton({
  label,
  active = false,
  onClick,
  className = "",
}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        px-3 py-1 rounded-full text-sm border transition
        ${
          active
            ? `bg-gray-200 text-black border-gray-200 active:bg-gray-300`
            : `bg-white text-grayscale-dark border-grayscale-light hover:bg-grayscale-light/30 active:bg-grayscale-light/50`
        }
        ${className}`}
    >
      {label}
    </button>
  );
}
