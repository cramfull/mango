import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet, useParams } from "react-router-dom";
import SideMenu from "../../components/user/SideMenu";
import useIsApp from "../../pages/user/UserPageApp";
import PostButton from "../../components/buttons/PostButton";
import useAuthStore from "../../store/auth/useAuthStore";
import type { UserType } from "../../type/user/userType";
import { useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { getUsers } from "../../service/core/users/fetchUsers";

const UserLayout = () => {
  const isApp = useIsApp(768);

  const { userId } = useParams();
  const { accessToken, setUserInfo } = useAuthStore();

  const [userInfo, setUserInfoState] = useState<UserType | null>(null);

  const myId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const isMyPage = Number(userId) === myId;

  const getUserInfo = async () => {
    if (!userId) return;

    try {
      const response = await getUsers(userId, isMyPage);
      setUserInfoState(response);
      // Sync to global store if it's my page
      if (isMyPage && response) {
        setUserInfo(response);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getUserInfo();
  }, [userId]);

  const showSideMenu = !isApp && isMyPage;

  const containerClass = isMyPage ? "max-w-6xl px-6" : "max-w-7xl px-55";

  return (
    <div className={`min-h-screen ${isApp ? "bg-white" : "bg-[#f7f4ee]"}`}>
      <Header />
      <NotificationToast />
      {!isApp ? (
        <div className={`${containerClass} mx-auto py-10`}>
          <div className="flex gap-10 items-start min-h-[calc(100vh-160px)]">
            {showSideMenu && (
              <div className="sticky top-35 w-63.5 shrink-0 self-start">
                <SideMenu userName={userInfo?.nickname ?? ""} view="web" />
              </div>
            )}

            <div className="flex-1">
              <Outlet />
            </div>
          </div>
        </div>
      ) : (
        <Outlet />
      )}
      <div className="fixed right-6 bottom-24 z-40">
        <PostButton defaultActive={false} className="lg:hidden" />
      </div>
      <BottomNav />
    </div>
  );
};

export default UserLayout;
