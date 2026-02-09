import Header from "../../components/header/Header";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";

import NotificationToast from "../../components/notification/NotificationToast";

const AuctionLayout = () => {
  return (
    <div className="flex h-screen flex-col">
      <NotificationToast />
      <Header />
      <div className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        <Outlet />
      </div>

      <BottomNav />
    </div>
  );
};

export default AuctionLayout;
