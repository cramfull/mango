import type { VoteState } from "../../components/buttons/VoteButton";

const ThumbsDownIcon = ({ state }: { state: VoteState }) => {
  const colorClass =
    state === "idle"
      ? "text-white"
      : state === "selected"
        ? "text-cons-color"
        : "text-grayscale-light";

  return (
    <svg
      width="18"
      height="18"
      viewBox="1 -1 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={colorClass}
    >
      <path
        d="M17 2V13M22 11V4C22 2.89543 21.1046 2 20 2H7.57377C6.09297 2 4.83379 3.08028 4.60859 4.54377L3.53165 11.5438C3.25211 13.3611 4.65824 15 6.49678 15H10C10.5523 15 11 15.4477 11 16V19.5342C11 20.896 12.104 22 13.4658 22C13.7907 22 14.085 21.8087 14.2169 21.5119L16.7361 15.5939C16.901 15.2327 17.2554 15 17.6426 15H20C21.1046 15 22 14.1046 22 13V11Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ThumbsDownIcon;
