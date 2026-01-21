// 취소 x, 대신 하나 누르면 하나 회색처리
// 버튼을 각자 만들고 하나의 로직으로 처리

import { useState } from "react";
import ThumbsDownIcon from "../../assets/thumbs/ThumbsDownIcon";
import ThumbsUpIcon from "../../assets/thumbs/ThumbsUpIcon";

type VoteVariant = "pros" | "cons";
export type VoteState = "idle" | "selected" | "disabled";

const getVoteButtonStyle = (variant: VoteVariant, state: VoteState) => {
  const base =
    "w-7 h-7 rounded-full transition-all duration-200 flex items-center justify-center border-2";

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
    // 선택됨: 배경 흰색, border와 아이콘 해당 색상
    return `${base} bg-white ${palette.borderColor} ${palette.press}`;
  }

  // 반대편(비활성 느낌): 회색 + 클릭은 가능해야 함
  return `${base} bg-white border-grayscale-light opacity-60 ${palette.press}`;
};

const VoteButtons = () => {
  const [vote, setVote] = useState<VoteVariant | null>(null);

  const getState = (variant: VoteVariant): VoteState => {
    if (vote === null) return "idle";
    if (vote === variant) return "selected";
    return "disabled";
  };

  const handleClick = (variant: VoteVariant) => {
    setVote((prev) => (prev === variant ? null : variant));
  };

  return (
    <div className="flex gap-2 items-center">
      <button
        type="button"
        className={getVoteButtonStyle("pros", getState("pros"))}
        onClick={() => handleClick("pros")}
        aria-label="좋아요"
      >
        <ThumbsUpIcon state={getState("pros")} />
      </button>

      <button
        type="button"
        className={getVoteButtonStyle("cons", getState("cons"))}
        onClick={() => handleClick("cons")}
        aria-label="싫어요"
      >
        <ThumbsDownIcon state={getState("cons")} />
      </button>
    </div>
  );
};

export default VoteButtons;
