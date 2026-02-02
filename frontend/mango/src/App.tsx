import { Outlet } from "react-router-dom";
import BottomNav from "./components/nav/BottomNav";
import NotificationToast from "./components/notification/NotificationToast";


function App() {
  return (
    <>
    <NotificationToast />
      <Outlet />
      <BottomNav />
    </>
  );
}

export default App;
