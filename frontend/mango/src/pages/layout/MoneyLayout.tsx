import Header from "../../components/header/Header";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";
import SideMenu from "../../components/user/SideMenu";
import useIsApp from "../../pages/user/UserPageApp";

// TODO: auth에서 가져오기
const myName = "SSAFY";

const MoneyLayout = () => {
  const isApp = useIsApp(768);
  const showSideMenu = !isApp;

  return (
    <div className={`min-h-screen ${isApp ? "bg-white" : "bg-[#f7f4ee]"}`}>
      <Header />

      {!isApp ? (
        <div className="mx-auto max-w-6xl px-6 py-10">
          <div className="flex min-h-[calc(100vh-160px)] items-start gap-10">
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

      <BottomNav />
    </div>
  );
};

export default MoneyLayout;
