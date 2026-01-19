import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import BottomNav from "./components/nav/BottomNav";
import Header from "./components/header/Header";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Header />
      <Outlet />
      <BottomNav />
    </QueryClientProvider>
  );
}

export default App;
