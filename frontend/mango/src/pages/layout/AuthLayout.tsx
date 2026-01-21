import Header from "../../components/header/Header";
import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <Outlet />
    </div>
  );
};

export default AuthLayout;
