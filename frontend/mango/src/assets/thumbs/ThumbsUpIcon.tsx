import type { VoteState } from "../../components/buttons/VoteButton";

const ThumbsUpIcon = ({ state }: { state: VoteState }) => {
  const colorClass =
    state === "idle"
      ? "text-white"
      : state === "selected"
        ? "text-pros-color"
        : "text-grayscale-light";

  return (
    <svg
      width="24"
      height="24"
      viewBox="-1 1 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={colorClass}
    >
      <path
        d="M7 22V11M2 13V20C2 21.1046 2.89543 22 4 22H16.4262C17.907 22 19.1662 20.9197 19.3914 19.4562L20.4683 12.4562C20.7479 10.6389 19.3418 9 17.5032 9H14C13.4477 9 13 8.55228 13 8V4.46584C13 3.10399 11.896 2 10.5342 2C10.2093 2 9.91498 2.1913 9.78306 2.48812L7.26394 8.40614C7.09895 8.76727 6.74463 9 6.35738 9H4C2.89543 9 2 9.89543 2 11V13Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ThumbsUpIcon;
