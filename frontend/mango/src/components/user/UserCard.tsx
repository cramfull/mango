import DefaultProfileIcon from "/icons/user/defaultProfile.svg";
import { normalizeUrl, handleAvatarError } from "../../utils/urlUtils";

type Props = {
  variant: "web" | "app";
  userName: string;
  profileImage?: string; // Added prop
  isMyPage?: boolean;
  actionLabel?: string;
  onActionClick?: () => void;
  onUserClick?: () => void;
};

const UserCard: React.FC<Props> = ({
  variant,
  userName,
  profileImage,
  isMyPage = false,
  actionLabel,
  onActionClick,
  onUserClick,
}) => {
  const isWeb = variant === "web";
  const hasAction = !!actionLabel;

  const imgSrc = normalizeUrl(profileImage, DefaultProfileIcon);

  // 웹 + 타인 + action 있을 때만: 버튼 오른쪽
  if (isWeb && !isMyPage && hasAction) {
    return (
      <div
        className={`rounded-xl border border-grayscale-light bg-white p-6 mb-3 ${onUserClick ? "cursor-pointer" : ""}`}
        onClick={onUserClick}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6 min-w-0">
            <img
              src={imgSrc}
              alt="프로필"
              className="w-20 h-20 shrink-0 rounded-full bg-gray-300 object-cover"
              onError={handleAvatarError}
            />
            <div className="font-bold truncate text-xl">{userName} 님</div>
          </div>
        </div>
      </div>
    );
  }

  // 그 외 (웹 내페이지 / 앱 프로필) : 기존 레이아웃
  return (
    <div
      className={`${isWeb
        ? "rounded-xl border border-grayscale-light bg-white p-4 mb-3"
        : "bg-white rounded-2xl border border-grayscale-light p-5 text-center"
        } ${onUserClick ? "cursor-pointer" : ""}`}
      onClick={onUserClick}
    >
      <div className={isWeb ? "flex items-center gap-3" : ""}>
        <img
          src={imgSrc}
          alt="프로필"
          className={`${isWeb ? "w-12 h-12" : "w-20 h-20 mx-auto"} rounded-full bg-gray-300 object-cover`}
          onError={handleAvatarError}
        />

        <div
          className={
            isWeb ? "font-bold" : "mt-3 text-xl font-extrabold hover:underline"
          }
        >
          {userName} 님
        </div>
      </div>

      {actionLabel && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onActionClick?.();
          }}
          className={`w-full rounded-xl border bg-grayscale-light/40 border-grayscale-light py-1 text-sm font-semibold text-black/60 active:bg-grayscale-light/70 cursor-pointer ${isWeb ? "mt-3" : "mt-4"
            }`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default UserCard;
