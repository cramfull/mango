import Header from "../../components/header/Header";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet } from "react-router-dom";
import PostButton from "../../components/buttons/PostButton";
import NotificationToast from "../../components/notification/NotificationToast";

const AuctionLayout = () => {
  return (
    <div className="flex h-screen flex-col">
      <NotificationToast />
      <Header />
      <Outlet />
      <div className="fixed right-6 bottom-24 z-40">
        <PostButton defaultActive={false} className="lg:hidden" />
      </div>
      <BottomNav />
    </div>
  );
};

export default AuctionLayout;
