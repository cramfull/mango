import Header from "../../components/header/Header";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet, useParams } from "react-router-dom";
import SideMenu from "../../components/user/SideMenu";
import useIsApp from "../../pages/user/UserPageApp";
import PostButton from "../../components/buttons/PostButton";

const LOGIN_USER_ID = 1; // TODO: auth에서 가져오기(전역 상태/쿼리)

const UserLayout = () => {
  const isApp = useIsApp(768);
  const { userId } = useParams();

  const profileUserId = Number(userId);
  const isMyPage = profileUserId === LOGIN_USER_ID;

  const showSideMenu = !isApp && isMyPage;

  const myName = "SSAFY"; // TODO: auth user name

  const containerClass = isMyPage ? "max-w-6xl px-6" : "max-w-7xl px-55";

  return (
    <div className={`min-h-screen ${isApp ? "bg-white" : "bg-[#f7f4ee]"}`}>
      <Header />
      {!isApp ? (
        <div className={`${containerClass} mx-auto py-10`}>
          <div className="flex gap-10 items-start min-h-[calc(100vh-160px)]">
            {showSideMenu && (
              <div className="sticky top-35 w-63.5 shrink-0 self-start">
                <SideMenu userName={myName} view="web" />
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
