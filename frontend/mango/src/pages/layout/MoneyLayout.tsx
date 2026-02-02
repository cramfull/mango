import { useEffect, useMemo } from "react";
import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";
import SideMenu from "../../components/user/SideMenu";
import useIsApp from "../../pages/user/UserPageApp";
import useAuthStore from "../../store/auth/useAuthStore";
import { jwtDecode } from "jwt-decode";
import { getUsers } from "../../service/core/users/fetchUsers";

const MoneyLayout = () => {
  const isApp = useIsApp(768);
  const showSideMenu = !isApp;
  const { accessToken, userInfo, setUserInfo } = useAuthStore();

  const myId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    try {
      return jwtDecode<{ userId: number }>(accessToken).userId;
    } catch {
      return null;
    }
  }, [accessToken]);

  // Fetch nickname for SideMenu if missing or fetch fresh data
  useEffect(() => {
    const fetchInfo = async () => {
      if (!myId) return;
      try {
        const data = await getUsers(String(myId), true);
        if (data) {
          setUserInfo(data);
        }
      } catch (error) {
        console.error(error);
      }
    };
    // Always fetch fresh data on mount to keep balance/info updated
    fetchInfo();
  }, [myId, setUserInfo]);

  return (
    <div className={`min-h-screen ${isApp ? "bg-white" : "bg-[#f7f4ee]"}`}>
      <Header />
      <NotificationToast />

      {!isApp ? (
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex min-h-[calc(100vh-160px)] items-start gap-10">
            {showSideMenu && (
              <div className="sticky top-35 w-63.5 shrink-0 self-start">
                <SideMenu
                  userName={userInfo?.nickname || "사용자"}
                  userId={myId || undefined}
                  view="web"
                />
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

      <BottomNav />
    </div>
  );
};

export default MoneyLayout;
