import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import SideMenu from "../../components/user/SideMenu";
import UserHeader from "../../components/user/UserHeader";
import UserCard from "../../components/user/UserCard";
import AuctionGrid from "../../components/user/AuctionGrid";
import type { AuctionItem } from "../../components/user/AuctionGrid";
import type { AuctionStatus } from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";
import SettingsIcon from "/icons/user/setting.svg";

const LOGIN_USER_ID = 1;

type AppScreen = "main" | "profile";

const UserPage: React.FC = () => {
  const isApp = useIsApp(768);
  const { userId } = useParams();
  const navigate = useNavigate();

  const profileUserId = userId ? Number(userId) : LOGIN_USER_ID;
  const isMyPage = profileUserId === LOGIN_USER_ID;

  const userName = isMyPage ? "김싸피" : "박싸피";
  const money = 34524;

  const items: AuctionItem[] = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => {
        let status: AuctionStatus = "READY";
        if (i === 2) status = "OPENED";
        if (i === 5) status = "PROGRESS";
        if (i === 6) status = "SOLD";
        if (i === 7) status = "EXPIRED";
        return {
          id: String(i + 1),
          title: `경매 상품 ${i + 1}`,
          img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
          status,
        };
      }),
    [],
  );

  const [appScreen, setAppScreen] = useState<AppScreen>("main");

  useEffect(() => {
    if (isApp) setAppScreen("main");
  }, [isApp]);

  /* =========================
     Web
     ========================= */
  if (!isApp) {
    return (
      <div>
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          {isMyPage ? "내 정보" : `${userName}님의 프로필`}
        </h1>

        {!isMyPage && (
          <UserCard
            variant="web"
            userName={userName}
            actionLabel="쪽지 보내기"
            onActionClick={() => console.log("쪽지 보내기")}
          />
        )}

        {isMyPage && (
          <UserHeader isMyPage={isMyPage} userName={userName} money={money} />
        )}

        <div className="mt-8 text-left">
          <AuctionGrid title="경매 내역" items={items} columns={5} />
        </div>
      </div>
    );
  }

  /* =========================
     App:
     - 내 페이지: 기존처럼 main <-> profile 화면 전환
     - 타인 페이지: main이 아니라 바로 Profile 화면으로
     ========================= */
  if (!isMyPage) {
    return (
      <AppProfile
        isMyPage={false}
        userName={userName}
        items={items}
        onBack={() => navigate(-1)}
        onEditProfile={() => {}}
        onSendMessage={() => console.log("쪽지 보내기")}
      />
    );
  }

  return appScreen === "main" ? (
    <AppMain
      userName={userName}
      money={money}
      onOpenProfile={() => setAppScreen("profile")}
    />
  ) : (
    <AppProfile
      isMyPage={isMyPage}
      userName={userName}
      items={items}
      onBack={() => setAppScreen("main")}
      onEditProfile={() => navigate(`/user/${profileUserId}/edit`)}
      onSendMessage={() => console.log("쪽지 보내기")}
    />
  );
};

export default UserPage;

/* AppMain 동일 */
const AppMain = ({
  userName,
  money,
  onOpenProfile,
}: {
  userName: string;
  money: number;
  onOpenProfile: () => void;
}) => {
  return (
    <div className="min-h-screen bg-[#f7f4ee] px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-extrabold pl-2 text-left">MY</h1>
        <button type="button" className="p-1" aria-label="설정">
          <img src={SettingsIcon} alt="설정" className="w-6 h-6" />
        </button>
      </div>

      <SideMenu
        view="app"
        userName={userName}
        money={money}
        onOpenProfile={onOpenProfile}
      />
    </div>
  );
};

/* AppProfile: actionLabel 로직만 isMyPage 기반으로 확실히 */
const AppProfile = ({
  isMyPage,
  userName,
  items,
  onBack,
  onEditProfile,
  onSendMessage,
}: {
  isMyPage: boolean;
  userName: string;
  items: AuctionItem[];
  onBack: () => void;
  onEditProfile: () => void;
  onSendMessage: () => void;
}) => {
  return (
    <div className="min-h-screen bg-[#f7f4ee] px-4 py-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm text-left font-bold text-black/60"
      >
        ← MY로
      </button>

      <UserCard
        variant="app"
        userName={userName}
        actionLabel={isMyPage ? "프로필 수정" : "쪽지 보내기"}
        onActionClick={isMyPage ? onEditProfile : onSendMessage}
      />

      <div className="mt-6">
        <AuctionGrid title="경매 내역" items={items} columns={3} />
      </div>
    </div>
  );
};
