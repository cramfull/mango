import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import BottomNav from "../../components/nav/BottomNav";
import { Outlet, useMatch } from "react-router-dom";
import PostButton from "../../components/buttons/PostButton";

const BoardLayout = () => {
  const isBuyList = useMatch("/board/buy");
  const isByeList = useMatch("/board/bye");
  const showPostButton = !!isBuyList || !!isByeList;

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <NotificationToast />
      <Outlet />
      <div className="fixed right-6 bottom-24 z-40">
        {showPostButton && (
          <PostButton defaultActive={false} className="lg:hidden" />
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default BoardLayout;
