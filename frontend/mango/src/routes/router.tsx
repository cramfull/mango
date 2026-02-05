import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import App from "../App";
import ProtectedRoute from "../components/auth/ProtectedRoute";
import MainPage from "../pages/Main";
import SignupPage from "../pages/auth/signup/SignupPage";
import SigninPage from "../pages/auth/signin/SigninPage";
import AuthLayout from "../pages/layout/AuthLayout";
import ProfileSetupPage from "../pages/auth/signup/ProfileSetupPage";
import AuctionListPage from "../pages/auction/AuctionListPage";
import AuctionUploadPage from "../pages/auction/AuctionUploadPage";
import AuctionEditPage from "../pages/auction/AuctionEditPage";
import AuctionLayout from "../pages/layout/AuctionLayout";
import ProfileSyncPage from "../pages/auth/signup/ProfileSyncPage";
import SignupSuccessPage from "../pages/auth/signup/SignupSuccessPage";
import SigninFallback from "../pages/auth/signin/SigninFallback";
import UserPage from "../pages/user/UserPage";
import UserEditPage from "../pages/user/UserEditPage";
import UserLikedPage from "../pages/user/UserLikedPage";
import UserSellPage from "../pages/user/UserSellPage";
import UserBuyPage from "../pages/user/UserBuyPage";
import UserPostsPage from "../pages/user/UserPostsPage";
import UserRecentAucPage from "../pages/user/UserRecentAucPage";
import UserRecentPostsPage from "../pages/user/UserRecentPostsPage";
import UserNotiAucPage from "../pages/user/UserNotiAucsPage";
import UserSettingsPage from "../pages/user/UserSettingsPage";
import AddressManagePage from "../pages/user/address/AddressManagePage";
import UserLayout from "../pages/layout/UserLayout";
import BuyBoardListPage from "../pages/board/BuyBoardListPage";
import ByeBoardListPage from "../pages/board/ByeBoardListPage";
import BoardUploadPage from "../pages/board/BoardUploadPage";
import BoardDetailPage from "../pages/board/BoardDetailPage";
import BoardLayout from "../pages/layout/BoardLayout";
import AuctionDetailPage from "../pages/auction/AuctionDetailPage";
import BidLayout from "../pages/layout/BidLayout";
import BidDetailPage from "../pages/bid/BidDetailPage";
import MoneyLayout from "../pages/layout/MoneyLayout";
import MoneyDetailPage from "../pages/money/withdraw/MoneyDetailPage";
import MoneyWithdrawPage from "../pages/money/withdraw/MoneyWithdrawPage";
import MoneyChargePage from "../pages/money/charge/MoneyChargePage";
import ChargeSuccessPage from "../pages/money/charge/ChargeSuccessPage";
import ChargeFailPage from "../pages/money/charge/ChargeFailPage";
import NotificationPage from "../pages/notification/NotificationPage";
import SnapPage from "../pages/snap/SnapPage";
import SearchPage from "../pages/search/SearchPage";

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
      { path: "upload", element: <ProtectedRoute><AuctionUploadPage /></ProtectedRoute> },
      { path: "edit/:id", element: <ProtectedRoute><AuctionEditPage /></ProtectedRoute> },
      { path: "detail/:id", element: <AuctionDetailPage /> },
    ],
  },
  {
    path: "user",
    element: <UserLayout />,
    children: [
      {
        path: ":userId",
        children: [
          { index: true, element: <UserPage /> },
          { path: "edit", element: <ProtectedRoute><UserEditPage /></ProtectedRoute> },
          { path: "likes", element: <ProtectedRoute><UserLikedPage /></ProtectedRoute> },
          { path: "sells", element: <ProtectedRoute><UserSellPage /></ProtectedRoute> },
          { path: "buys", element: <ProtectedRoute><UserBuyPage /></ProtectedRoute> },
          { path: "posts", element: <ProtectedRoute><UserPostsPage /></ProtectedRoute> },
          { path: "recent-auctions", element: <ProtectedRoute><UserRecentAucPage /></ProtectedRoute> },
          { path: "recent-posts", element: <ProtectedRoute><UserRecentPostsPage /></ProtectedRoute> },
          { path: "noti-auctions", element: <ProtectedRoute><UserNotiAucPage /></ProtectedRoute> },
          { path: "settings", element: <ProtectedRoute><UserSettingsPage /></ProtectedRoute> },
          { path: "settings/address", element: <ProtectedRoute><AddressManagePage /></ProtectedRoute> },
        ],
      },
    ],
  },
  {
    path: "board",
    element: <BoardLayout />,
    children: [
      { path: "buy", element: <BuyBoardListPage /> },
      { path: "bye", element: <ByeBoardListPage /> },

      { path: "upload", element: <ProtectedRoute><BoardUploadPage /></ProtectedRoute> },

      { path: "detail/:boardId", element: <BoardDetailPage /> },
    ],
  },
  {
    path: "bid",
    element: <BidLayout />,
    children: [
      // // (선택) 낙찰/판매 목록
      // { index: true, element: <BidListPage /> },

      // 낙찰 상세(구매자/판매자 공용: role에 따라 화면 분기)
      { path: "detail/:bidId", element: <ProtectedRoute><BidDetailPage /></ProtectedRoute> },
    ],
  },
  {
    path: "money",
    element: <MoneyLayout />,
    children: [
      // 망고머니 상세 / 내역 페이지
      { index: true, element: <ProtectedRoute><MoneyDetailPage /></ProtectedRoute> },

      // 인출
      { path: "withdraw", element: <ProtectedRoute><MoneyWithdrawPage /></ProtectedRoute> },

      // 충전
      {
        path: "charge",
        element: <ProtectedRoute><MoneyChargePage /></ProtectedRoute>,
      },
    ],
  },
  { path: "success", element: <ChargeSuccessPage /> },
  { path: "fail", element: <ChargeFailPage /> },
  {
    path: "notifications",
    element: <App />,
    children: [
      { index: true, element: <NotificationPage /> }
    ]
  },
  {
    path: "search",
    element: <SearchPage />,
  },
  {
    path: "snap",
    element: <SnapPage />,
  },
]);

export default function Router() {
  return <RouterProvider router={router} />;
}
