// src/components/board/VotePanel.tsx
import { useMemo, useState } from "react";
import ThumbsDownIcon from "../../assets/thumbs/ThumbsDownIcon";
import ThumbsUpIcon from "../../assets/thumbs/ThumbsUpIcon";

export type VoteVariant = "pros" | "cons";
export type VoteState = "idle" | "selected" | "disabled";

export type VoteCounts = {
  pros: number;
  cons: number;
};

type VoteMeta = {
  action: "vote" | "switch" | "unvote";
  from: VoteVariant | null;
  to: VoteVariant | null;
};

type Props = {
  vote: VoteVariant | null; // ✅ 부모가 내려줌 (단일 소스)
  counts: VoteCounts; // ✅ 부모가 내려줌 (단일 소스)
  onVote: (meta: VoteMeta) => Promise<void>; // ✅ 서버 호출+상태반영은 부모에서
  allowUnvote?: boolean;
  className?: string;
  prosLabel?: string;
  consLabel?: string;
};

const getVoteButtonStyle = (variant: VoteVariant, state: VoteState) => {
  const base =
    "w-40 h-8 rounded-lg transition-all duration-200 flex items-center justify-center border-2";

  const palette =
    variant === "pros"
      ? {
          borderColor: "border-pros-color",
          bg: "bg-pros-color",
          press: "active:bg-pros-press",
        }
      : {
          borderColor: "border-cons-color",
          bg: "bg-cons-color",
          press: "active:bg-cons-press",
        };

  if (state === "idle")
    return `${base} ${palette.bg} border-transparent ${palette.press}`;
  if (state === "selected")
    return `${base} bg-white ${palette.borderColor} ${palette.press}`;
  return `${base} bg-white border-grayscale-light opacity-60 ${palette.press}`;
};

function clampPct(n: number) {
  if (Number.isNaN(n)) return 0;
  if (n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

export default function VotePanel({
  vote,
  counts,
  onVote,
  allowUnvote = true,
  className = "",
  prosLabel = "찬성",
  consLabel = "반대",
}: Props) {
  const [loading, setLoading] = useState(false);

  const getState = (variant: VoteVariant): VoteState => {
    if (vote === null) return "idle";
    if (vote === variant) return "selected";
    return "disabled";
  };

  const total = counts.pros + counts.cons;

  const { prosPct, consPct } = useMemo(() => {
    if (!total) return { prosPct: 0, consPct: 0 };
    const p = clampPct(Math.round((counts.pros / total) * 100));
    return { prosPct: p, consPct: 100 - p };
  }, [counts.pros, counts.cons, total]);

  const handleClick = async (variant: VoteVariant) => {
    if (loading) return;
    if (!allowUnvote && vote !== null) return;

    const prevVote = vote;

    let action: "vote" | "switch" | "unvote" = "vote";
    let nextVote: VoteVariant | null = variant;

    if (prevVote === null) {
      action = "vote";
      nextVote = variant;
    } else if (prevVote === variant) {
      if (!allowUnvote) return;
      action = "unvote";
      nextVote = null;
    } else {
      if (!allowUnvote) return;
      action = "switch";
      nextVote = variant;
    }

    try {
      setLoading(true);
      await onVote({ action, from: prevVote, to: nextVote });
    } finally {
      setLoading(false);
    }
  };

  const voted = vote !== null;

  return (
    <section
      className={[
        "w-full rounded-lg border border-grayscale-light bg-white p-4 px-6",
        className,
      ].join(" ")}
    >
      <div className="mb-3">
        <div className="h-6 w-full overflow-hidden rounded-full bg-grayscale-light/40">
          {!voted ? (
            <div className="h-full w-full bg-grayscale-light/80" />
          ) : (
            <div className="flex h-full w-full">
              <div
                className="h-full bg-pros-color transition-all duration-300"
                style={{ width: `${prosPct}%` }}
              />
              <div
                className="h-full bg-cons-color transition-all duration-300"
                style={{ width: `${consPct}%` }}
              />
            </div>
          )}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs font-semibold">
          <span
            className={voted ? "text-pros-color" : "text-grayscale-dark/60"}
          >
            {voted
              ? `${prosPct}% (${counts.pros})`
              : "투표 후 결과 확인이 가능합니다."}
          </span>
          <span
            className={voted ? "text-cons-color" : "text-grayscale-dark/60"}
          >
            {voted ? `${consPct}% (${counts.cons})` : ""}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className={getVoteButtonStyle("pros", getState("pros"))}
          onClick={() => handleClick("pros")}
          aria-label={prosLabel}
        >
          <ThumbsUpIcon state={getState("pros")} />
        </button>

        <button
          type="button"
          className={getVoteButtonStyle("cons", getState("cons"))}
          onClick={() => handleClick("cons")}
          aria-label={consLabel}
        >
          <ThumbsDownIcon state={getState("cons")} />
        </button>
      </div>

      {voted && (
        <div className="mt-2 text-right text-xs font-medium text-grayscale-dark/40">
          {total}명 참여
        </div>
      )}
    </section>
  );
}
