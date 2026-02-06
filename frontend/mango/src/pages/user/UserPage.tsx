import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { jwtDecode } from "jwt-decode";

import SideMenu from "../../components/user/SideMenu";
import UserHeader from "../../components/user/UserHeader";
import UserCard from "../../components/user/UserCard";
import AuctionGrid from "../../components/user/AuctionGrid";
import type { AuctionItem } from "../../components/user/AuctionGrid";
import useIsApp from "./UserPageApp";
import SettingsIcon from "/icons/user/setting.svg";
import useAuthStore from "../../store/auth/useAuthStore";
import { getUsers } from "../../service/core/users/fetchUsers";
import { getUserAuctionList } from "../../service/auction/user/fetchUserAuction";
import type { UserType } from "../../type/user/userType";

type AppScreen = "main" | "profile";

export default function UserPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const { userId } = useParams();
  const { accessToken } = useAuthStore();
  const { ref, inView } = useInView();

  const [userInfo, setUserInfo] = useState<UserType | null>(null);

  const myId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const isMyPage = Number(userId) === myId;

  const getUserInfo = async () => {
    if (!userId) return;

    try {
      const response = await getUsers(userId, isMyPage);
      setUserInfo(response);
      if (isMyPage && response) {
        useAuthStore.getState().setUserInfo(response);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getUserInfo();
  }, [userId]);

  // 경매 내역 조회 (무한 스크롤)
  const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["userAuctions", userId],
    queryFn: ({ pageParam }) => getUserAuctionList(Number(userId), pageParam, 20),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.cursor.hasNext ? (lastPage.cursor.nextCursorId ?? undefined) : undefined,
    enabled: !!userId,
  });

  const items: AuctionItem[] = useMemo(() => {
    if (!data) return [];
    return data.pages
      .flatMap((page) => page.contents)
      .map((item) => ({
        id: item.id,
        title: item.title,
        img: item.thumbnailUrl,
        status: item.auctionStatus,
        /** 이미지는 없는데 미디어 개수가 0보다 크면 처리 중(Pending)으로 간주 */
        isPending: !item.thumbnailUrl && (item.totalMediaCount ?? 0) > 0,
      }));
  }, [data]);

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const [appScreen, setAppScreen] = useState<AppScreen>("main");

  useEffect(() => {
    if (isApp) setAppScreen("main");
  }, [isApp]);

  /* =========================
     Web
     ========================= */
  if (!isApp) {
    return (
      <div className="p-4">
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          {isMyPage ? "내 정보" : `${userInfo?.nickname}님의 프로필`}
        </h1>

        {!isMyPage && (
          <UserCard
            variant="web"
            userName={userInfo?.nickname ?? ""}
            profileImage={userInfo?.profileImage}
            actionLabel="쪽지 보내기"
            onActionClick={() => console.log("쪽지 보내기")}
          />
        )}

        {isMyPage && (
          <UserHeader
            isMyPage={isMyPage}
            userName={userInfo?.nickname ?? ""}
            money={userInfo?.balance ?? 0}
          />
        )}

        <div className="mt-8 text-left">
          <AuctionGrid title="경매 내역" items={items} columns={5} />
          {/* Infinite Scroll Sentinel */}
          <div ref={ref} className="h-4" />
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
        userName={userInfo?.nickname ?? ""}
        profileImage={userInfo?.profileImage}
        items={items}
        onBack={() => navigate(-1)}
        onEditProfile={() => { }}
        sentinelRef={ref}
      />
    );
  }

  return appScreen === "main" ? (
    <AppMain
      money={userInfo?.balance ?? 0}
      onOpenProfile={() => setAppScreen("profile")}
    />
  ) : (
    <AppProfile
      isMyPage={isMyPage}
      userName={userInfo?.nickname ?? ""}
      profileImage={userInfo?.profileImage}
      items={items}
      onBack={() => setAppScreen("main")}
      onEditProfile={() => navigate(`/user/${userId}/edit`)}
      sentinelRef={ref}
    />
  );
}

/* AppMain 동일 */
const AppMain = ({
  money,
  onOpenProfile,
}: {
  money: number;
  onOpenProfile: () => void;
}) => {
  return (
    <div className="min-h-screen px-4 py-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-extrabold pl-2 text-left">MY</h1>
        <button type="button" className="p-1" aria-label="설정">
          <img src={SettingsIcon} alt="설정" className="w-6 h-6" />
        </button>
      </div>

      <SideMenu
        view="app"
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
  profileImage,
  items,
  onBack,
  onEditProfile,
  sentinelRef,
}: {
  isMyPage: boolean;
  userName: string;
  profileImage?: string;
  items: AuctionItem[];
  onBack: () => void;
  onEditProfile: () => void;
  sentinelRef?: (node?: Element | null) => void;
}) => {
  return (
    <div className="min-h-screen px-4 py-6">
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
        profileImage={profileImage}
        actionLabel={isMyPage ? "프로필 수정" : ""}
        onActionClick={isMyPage ? onEditProfile : () => { }}
      />

      <div className="mt-6">
        <AuctionGrid title="경매 내역" items={items} columns={3} />
        {/* Infinite Scroll Sentinel */}
        <div ref={sentinelRef} className="h-4" />
      </div>
    </div>
  );
};
