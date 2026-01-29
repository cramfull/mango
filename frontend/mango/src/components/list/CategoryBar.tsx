import { CATEGORIES } from "../../constants/categories";

type Props = {
  value: number | null;
  onChange: (id: number | null) => void;
};

export default function CategoryBar({ value, onChange }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto py-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={[
          "shrink-0 rounded-full px-3 py-1 text-sm font-bold",
          value === null
            ? "bg-white text-grayscale-dark"
            : "bg-grayscale-light/30 text-grayscale-dark/60",
        ].join(" ")}
      >
        전체
      </button>

      {CATEGORIES.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          className={[
            "shrink-0 rounded-full px-3 py-1 text-sm font-bold",
            value === c.id
              ? "bg-white text-grayscale-dark"
              : "bg-grayscale-light/30 text-grayscale-dark/60",
          ].join(" ")}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
