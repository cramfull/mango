// 가져올 때
// const MainPage = () => {
//   return <PostButton defaultActive={true}></PostButton>;
// };

import { useState } from "react";

const getVariantStyle = (isActive: boolean) => {
  return `
      ${isActive ? "bg-primary-accent" : "bg-white"}
      border border-primary-accent
      ${!isActive ? "active:bg-primary-accent/10" : "active:bg-primary-press"}
    `;
};

interface PostButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 테스트/초기값용 */
  defaultActive?: boolean;
  disabled?: boolean;
  className?: string;
}

const PostButton = ({
  defaultActive = false,
  disabled = false,
  className = "",
  ...rest
}: PostButtonProps) => {
  const [isActive, setIsActive] = useState(defaultActive);
  const btnStyle = getVariantStyle(isActive);

  // + 모양(선 2개)을 만든 다음, wrapper를 45도 회전시키면 X가 됨
  // inactive: rotate-0  -> +
  // active  : rotate-45 -> X
  const iconColor = isActive ? "bg-white" : "bg-primary-accent";

  return (
    <button
      type="button"
      aria-pressed={isActive}
      disabled={disabled}
      onClick={(e) => {
        rest.onClick?.(e);
        if (disabled) return;
        setIsActive((prev) => !prev);
      }}
      className={`
        inline-flex items-center justify-center
        rounded-full
        w-10 h-10
        ${btnStyle}
        disabled:cursor-not-allowed disabled:opacity-50
        ${className}
      `}
      {...rest}
    >
      {/* 아이콘 도형 (+ / X) */}
      <span
        className={`
          relative block
          w-2 h-2
          transition-transform duration-200 ease-out
          ${isActive ? "rotate-45" : "rotate-0"}
        `}
      >
        {/* 가로 선 */}
        <span
          className={`
            absolute left-1/2 top-1/2
            -translate-x-1/2 -translate-y-1/2
            w-5 h-0.5
            ${iconColor}
          `}
        />
        {/* 세로 선 */}
        <span
          className={`
            absolute left-1/2 top-1/2
            -translate-x-1/2 -translate-y-1/2
            w-0.5 h-5
            ${iconColor}
          `}
        />
      </span>
    </button>
  );
};

export default PostButton;
