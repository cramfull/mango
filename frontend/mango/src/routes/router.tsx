import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import App from "../App";
import MainPage from "../pages/Main";
import SignupPage from "../pages/auth/signup/SignupPage";
import SigninPage from "../pages/auth/signin/SigninPage";
import AuthLayout from "../pages/layout/AuthLayout";
import ProfileSetupPage from "../pages/auth/signup/ProfileSetupPage";
import AuctionListPage from "../pages/auction/AuctionListPage";
import AuctionUploadPage from "../pages/auction/AuctionUploadPage";
import AuctionLayout from "../pages/layout/AuctionLayout";
import ProfileSyncPage from "../pages/auth/signup/ProfileSyncPage";
import SignupSuccessPage from "../pages/auth/signup/SignupSuccessPage";
import SigninFallback from "../pages/auth/signin/SigninFallback";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      // index : true는 부모 경로와 완전히 동일한 URL. 별도의 path 없음
      // 한 부모당 하나의 index
      { index: true, element: <Navigate to="/home" replace /> },
      { path: "home", element: <MainPage /> },
    ],
  },
  {
    path: "auth",
    element: <AuthLayout />,
    children: [
      { path: "signin", element: <SigninPage /> },
      { path: "signup", element: <SignupPage /> },
      { path: "profileSetup", element: <ProfileSetupPage /> },
      { path: "profileSync", element: <ProfileSyncPage /> },
      { path: "success", element: <SignupSuccessPage /> },
      { path: "login-success", element: <SigninFallback /> },
    ],
  },
  {
    path: "auction",
    element: <AuctionLayout />,
    children: [
      { index: true, element: <AuctionListPage /> },
      { path: "upload", element: <AuctionUploadPage /> },
    ],
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}
