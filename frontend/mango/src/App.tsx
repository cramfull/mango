import { Outlet } from "react-router-dom";
import BottomNav from "./components/nav/BottomNav";
import NotificationToast from "./components/notification/NotificationToast";


function App() {
  return (
    <>
    <NotificationToast />
    <div className="pb-20 lg:pb-0">
      <Outlet />
    </div>
    <BottomNav />
    </>
  );
}

export default App;
