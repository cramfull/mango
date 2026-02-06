import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";
import useIsApp from "../../pages/user/UserPageApp";

const BidLayout = () => {
  const isApp = useIsApp(768);

  return (
    <div className="min-h-screen bg-[#f7f4ee]">
      <Header />
      <NotificationToast />

      {!isApp ? (
        <div className="mx-auto max-w-5xl px-4 md:px-12 md:mb-16 lg:mb-0 lg:px-24 py-10">
          <div className="min-h-[calc(100vh-160px)]">
            <Outlet />
          </div>
        </div>
      ) : (
        <div className="pb-20 lg:pb-0">
          <Outlet />
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default BidLayout;
