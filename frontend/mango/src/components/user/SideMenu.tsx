import React from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import UserCard from "./UserCard";
import useAuthStore from "../../store/auth/useAuthStore";
import DefaultProfileIcon from "/icons/user/defaultProfile.svg";
import MangoLogo from "/icons/logo/orangeLogo.svg";
import ArrowButton from "../buttons/ArrowButton";

import HeartIcon from "/icons/user/heart.svg";
import PaperIcon from "/icons/user/paper.svg";
import BasketIcon from "/icons/user/basket.svg";
import EditIcon from "/icons/user/edit.svg";
import FireIcon from "/icons/user/fire.svg";
import TimeIcon from "/icons/user/time.svg";
import BellIcon from "/icons/user/bell.svg";

type Props = {
  view: View;
  money?: number;
  userId?: number; // Add optional userId
  onOpenProfile?: () => void;
};

type View = "web" | "app";

type MenuItem = {
  key: string;
  label: string;
  to?: string;
  iconSrc?: string;
  showWebArrow?: boolean;
  // true면 정확히 그 경로일 때만 active (ex: 프로필 메인)
  exact?: boolean;
};

const isActivePath = (pathname: string, to: string, exact?: boolean) => {
  if (exact) return pathname === to;
  return pathname === to || pathname.startsWith(to + "/");
};

const SideMenu: React.FC<Props> = ({
  view,
  money = 0,
  userId: propUserId,
  onOpenProfile,
}) => {
  const { userInfo } = useAuthStore();
  const userName = userInfo?.nickname || "";
  const profileImage = userInfo?.profileImage;

  const imgSrc = profileImage
    ? (profileImage.startsWith("http") || profileImage.startsWith("data:")
      ? profileImage
      : `https://${profileImage}`)
    : DefaultProfileIcon;

  const isApp = view === "app";
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();

  const userId = propUserId || params.userId;
  const base = `/user/${userId}`;

  const goEdit = () => {
    navigate(`${base}/edit`);
  };

  const tradeMenu: MenuItem[] = [
    {
      key: "likes",
      label: "관심 경매",
      iconSrc: HeartIcon,
      to: `${base}/likes`,
    },
    {
      key: "sells",
      label: "판매 내역",
      iconSrc: PaperIcon,
      to: `${base}/sells`,
    },
    {
      key: "buys",
      label: "구매 내역",
      iconSrc: BasketIcon,
      to: `${base}/buys`,
    },
  ];

  const activityMenu: MenuItem[] = [
    {
      key: "posts",
      label: "내가 쓴 글",
      iconSrc: EditIcon,
      to: `${base}/posts`,
    },
    {
      key: "recent-auctions",
      label: "최근 본 경매",
      iconSrc: FireIcon,
      to: `${base}/recent-auctions`,
    },
    {
      key: "recent-posts",
      label: "최근 본 게시글",
      iconSrc: TimeIcon,
      to: `${base}/recent-posts`,
    },
    {
      key: "noti-auctions",
      label: "알림 신청한 경매",
      iconSrc: BellIcon,
      to: `${base}/noti-auctions`,
    },
  ];

  const settingsMenu: MenuItem[] = [
    {
      key: "settings",
      label: "설정",
      to: `${base}/settings`,
      showWebArrow: true,
    },
  ];

  // 앱 main
  if (isApp) {
    return (
      <div>
        <div className="bg-white rounded-xl border border-grayscale-light overflow-hidden">
          <button
            type="button"
            onClick={onOpenProfile}
            className="w-full flex items-center gap-4 p-4 border-b border-grayscale-light text-left"
          >
            <img
              src={imgSrc}
              alt="프로필"
              className="w-12 h-12 rounded-full bg-gray-300 object-cover"
            />
            <div className="font-bold">{userName}</div>

            <div className="ml-auto">
              <ArrowButton dir="right" as="div" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/money")}
            className="
              w-full border-t border-black/10
              flex items-center p-4
              text-left
              active:bg-black/5
            "
          >
            <img src={MangoLogo} alt="MANGO" className="h-4 w-auto" />
            <div className="ml-1 font-bold">PAY</div>

            <div className="ml-auto text-sm font-medium">
              {money.toLocaleString()}원
            </div>

            <div className="ml-px">
              <ArrowButton dir="right" className="text-primary-accent" as="div" />
            </div>
          </button>
        </div>

        <Section title="나의 거래" view="app">
          {tradeMenu.map((m) => (
            <MenuRow
              key={m.key}
              label={m.label}
              iconSrc={m.iconSrc}
              view="app"
              onClick={m.to ? () => navigate(m.to!) : undefined}
              active={
                m.to ? isActivePath(location.pathname, m.to, m.exact) : false
              }
            />
          ))}
        </Section>

        <Section title="나의 활동" view="app">
          {activityMenu.map((m) => (
            <MenuRow
              key={m.key}
              label={m.label}
              iconSrc={m.iconSrc}
              view="app"
              onClick={m.to ? () => navigate(m.to!) : undefined}
              active={
                m.to ? isActivePath(location.pathname, m.to, m.exact) : false
              }
            />
          ))}
        </Section>

        <Section title="기타" view="app">
          {settingsMenu.map((m) => (
            <MenuRow
              key={m.key}
              label={m.label}
              iconSrc={m.iconSrc}
              view="app"
              onClick={m.to ? () => navigate(m.to!) : undefined}
              active={
                m.to ? isActivePath(location.pathname, m.to, m.exact) : false
              }
              showWebArrow={true}
            />
          ))}
        </Section>
      </div>
    );
  }

  // 웹
  return (
    <aside className="rounded-lg p-3">
      <UserCard
        variant="web"
        isMyPage={true}
        userName={userName}
        profileImage={profileImage}
        actionLabel="프로필 수정"
        onActionClick={goEdit}
        onUserClick={() => navigate(base)}
      />

      <Section title="나의 거래" view="web">
        {tradeMenu.map((m) => (
          <MenuRow
            key={m.key}
            label={m.label}
            iconSrc={m.iconSrc}
            view="web"
            onClick={m.to ? () => navigate(m.to!) : undefined}
            active={
              m.to ? isActivePath(location.pathname, m.to, m.exact) : false
            }
          />
        ))}
      </Section>

      <Section title="나의 활동" view="web">
        {activityMenu.map((m) => (
          <MenuRow
            key={m.key}
            label={m.label}
            iconSrc={m.iconSrc}
            view="web"
            onClick={m.to ? () => navigate(m.to!) : undefined}
            active={
              m.to ? isActivePath(location.pathname, m.to, m.exact) : false
            }
          />
        ))}
      </Section>
      <div className="mt-1 bg-white rounded-lg border border-grayscale-light p-3 text-sm">
        <MenuRow
          label="설정"
          view="web"
          showWebArrow
          onClick={() => navigate(`${base}/settings`)}
          active={isActivePath(location.pathname, `${base}/settings`, true)}
        />
      </div>
    </aside>
  );
};

const Section = ({
  title,
  view,
  children,
}: {
  title: string;
  view: "web" | "app";
  children: React.ReactNode;
}) => {
  const isApp = view === "app";
  return (
    <div
      className={
        isApp
          ? "mt-2 bg-white rounded-lg border border-grayscale-light p-4"
          : "mt-1 bg-white rounded-lg border border-grayscale-light p-6 text-left"
      }
    >
      <div
        className={
          isApp
            ? "font-extrabold mb-3 text-left text-sm"
            : "font-extrabold mb-5 text-sm"
        }
      >
        {title}
      </div>
      <div
        className={
          isApp
            ? "flex flex-col gap-3.5 mb-2 text-sm"
            : "flex flex-col gap-4 mb-2 text-sm"
        }
      >
        {children}
      </div>
    </div>
  );
};

type MenuRowProps = {
  label: string;
  iconSrc?: string;
  view: "web" | "app";
  onClick?: () => void;
  showWebArrow?: boolean;
  active?: boolean;
};

const MenuRow = ({
  label,
  iconSrc,
  view,
  onClick,
  showWebArrow = false,
  active = false,
}: MenuRowProps) => {
  const isApp = view === "app";

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "w-full flex items-center gap-3 text-left",
        "cursor-pointer transition-colors",
        active ? "text-primary-accent" : "text-black",
        "hover:text-primary-accent",
      ].join(" ")}
    >
      {iconSrc ? (
        <img src={iconSrc} alt="" className="w-5 h-5 shrink-0" />
      ) : (
        <div />
      )}

      <div className="font-medium">{label}</div>

      {(isApp || showWebArrow) && (
        <div className="ml-auto">
          <ArrowButton dir="right" as="div" />
        </div>
      )}
    </button>
  );
};

export default SideMenu;
