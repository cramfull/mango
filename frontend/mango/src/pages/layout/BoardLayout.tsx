import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";

const BoardLayout = () => {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <NotificationToast />
      <div className="flex-1 overflow-y-auto pb-20 lg:pb-0">
        <Outlet />
      </div>

      <BottomNav />
    </div>
  );
};

export default BoardLayout;
