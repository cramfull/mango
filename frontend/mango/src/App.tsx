import { Outlet } from "react-router-dom";
import BottomNav from "./components/nav/BottomNav";
import NotificationListener from "./components/notification/NotificationListener";
import NotificationToast from "./components/notification/NotificationToast";

function App() {
  return (
    <>
      <NotificationListener />
      <NotificationToast />
      <Outlet />
      <BottomNav />
    </>
  );
}

export default App;
