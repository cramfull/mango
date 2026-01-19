import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "../App";
import MainPage from "../pages/Main";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      // index : true는 부모 경로와 완전히 동일한 URL. 별도의 path 없음
      // 한 부모당 하나의 index
      { path: "home", element: <MainPage /> },
    ],
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}
