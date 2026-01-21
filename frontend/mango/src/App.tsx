import { Outlet } from "react-router-dom";
import BottomNav from "./components/nav/BottomNav";

function App() {
  return (
    <>
      <Outlet />
      <BottomNav />
    </>
  );
}

export default App;
