import Header from "../../components/header/Header";
import NotificationToast from "../../components/notification/NotificationToast";
import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <NotificationToast />
      <Outlet />
    </div>
  );
};

export default AuthLayout;
