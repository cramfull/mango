import { useMemo, useState } from "react";
import ThumbsDownIcon from "../../assets/thumbs/ThumbsDownIcon";
import ThumbsUpIcon from "../../assets/thumbs/ThumbsUpIcon";

type VoteVariant = "pros" | "cons";
export type VoteState = "idle" | "selected" | "disabled";

type VoteCounts = {
  pros: number;
  cons: number;
};

type Props = {
  postId?: string | number;
  initialVote?: VoteVariant | null;
  initialCounts?: VoteCounts;

  /**
   * 서버 연동 시:
   * - 추천: { action: "vote" | "switch" | "unvote", from?: VoteVariant, to?: VoteVariant }
   * - 지금은 기존 시그니처를 유지하되, 필요하면 action을 추가하는 방향이 가장 안전함.
   */
  onVote?: (
    variant: VoteVariant,
    meta?: {
      action: "vote" | "switch" | "unvote";
      from: VoteVariant | null;
      to: VoteVariant | null;
    },
  ) => Promise<{ counts?: VoteCounts } | void>;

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

  if (state === "idle") {
    return `${base} ${palette.bg} border-transparent ${palette.press}`;
  }
  if (state === "selected") {
    return `${base} bg-white ${palette.borderColor} ${palette.press}`;
  }
  return `${base} bg-white border-grayscale-light opacity-60 ${palette.press}`;
};

function clampPct(n: number) {
  if (Number.isNaN(n)) return 0;
  if (n < 0) return 0;
  if (n > 100) return 100;
  return n;
}

export default function VotePanel({
  initialVote = null,
  initialCounts = { pros: 0, cons: 0 },
  onVote,
  allowUnvote = true,
  className = "",
  prosLabel = "찬성",
  consLabel = "반대",
}: Props) {
  const [vote, setVote] = useState<VoteVariant | null>(initialVote);
  const [counts, setCounts] = useState<VoteCounts>(initialCounts);
  const [loading, setLoading] = useState<null | VoteVariant>(null);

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

    // nextVote 결정
    let nextVote: VoteVariant | null = variant;
    let action: "vote" | "switch" | "unvote" = "vote";

    if (prevVote === null) {
      // 처음 투표
      action = "vote";
      nextVote = variant;
    } else if (prevVote === variant) {
      // 같은 버튼 다시 누름 -> 취소
      if (!allowUnvote) return;
      action = "unvote";
      nextVote = null;
    } else {
      // 반대편으로 변경
      if (!allowUnvote) return;
      action = "switch";
      nextVote = variant;
    }

    // 낙관적 업데이트 (전이 기반)
    setVote(nextVote);
    setCounts((prev) => {
      let { pros, cons } = prev;

      // 1) 이전 표 제거
      if (prevVote === "pros") pros = Math.max(0, pros - 1);
      if (prevVote === "cons") cons = Math.max(0, cons - 1);

      // 2) 다음 표 반영
      if (nextVote === "pros") pros = pros + 1;
      if (nextVote === "cons") cons = cons + 1;

      return { pros, cons };
    });

    if (!onVote) return;

    try {
      setLoading(variant);
      const res = await onVote(variant, {
        action,
        from: prevVote,
        to: nextVote,
      });
      if (res && "counts" in res && res.counts) setCounts(res.counts);
    } finally {
      setLoading(null);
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
      {/* 게이지바: 투표 전 회색 / 투표 후 분할 */}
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

        {/* 퍼센트 */}
        <div className="mt-2 flex items-center justify-between text-xs font-semibold">
          <span
            className={voted ? "text-pros-color" : "text-grayscale-dark/60"}
          >
            {voted ? `${prosPct}%` : "투표 후 결과 확인이 가능합니다."}
          </span>
          <span
            className={voted ? "text-cons-color" : "text-grayscale-dark/60"}
          >
            {voted ? `${consPct}%` : ""}
          </span>
        </div>
      </div>

      {/* 버튼 */}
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
    </section>
  );
}
