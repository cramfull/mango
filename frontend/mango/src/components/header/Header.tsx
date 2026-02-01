import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    "relative cursor-pointer hover:text-black transition",
    isActive ? "text-black font-semibold" : "text-grayscale-warm",
    // 밑줄(활성)
    isActive
      ? "after:absolute after:left-0 after:-bottom-2 after:h-[2px] after:w-full after:bg-black after:content-['']"
      : "",
  ].join(" ");

const Header = ({ title }: { title?: string }) => {
  const { accessToken, userType, logout } = useAuthStore();
  const navigate = useNavigate();

  const userId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const location = useLocation();
  const isAuthPage = location.pathname.startsWith("/auth");

  if (isAuthPage) return null;

  return (
    <>
      {/* 모바일 헤더 */}
      <header className="flex p-4 justify-between bg-background-default md:hidden">
        <button onClick={() => navigate(-1)}>
          <img src="\icons\header\leftArrowIcon.svg" alt="left arrow" />
        </button>
        <div className="absolute h-7.5 flex items-center left-1/2 -translate-x-1/2 text-base font-medium">
          {title}
        </div>
        {userType !== null && (
          <div className="ml-auto flex items-center md:gap-2">
            <img src="\icons\header\bellIcon.svg" alt="alarm" />
            <img src="\icons\header\searchIcon.svg" alt="search" />
          </div>
        )}
      </header>

      {/* 데스크탑 헤더 */}
      <div className="hidden md:block sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-grayscale-light">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center">
              <img
                src="/icons/logo/orangeLogo.svg"
                alt="MANGO"
                className="h-7 w-auto cursor-pointer"
                onClick={() => navigate("/")}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-105 h-10 rounded-full border border-grayscale-light px-4 flex items-center justify-between text-sm text-grayscale-warm">
                <span>텀블러 경매 나와라 뚝딱!</span>
                <img
                  src="\icons\header\searchIcon.svg"
                  alt="search"
                  className="opacity-30"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-grayscale-warm">
            <Link
              to={"/auction/upload"}
              className="cursor-pointer hover:text-black"
            >
              경매 물품 등록
            </Link>
            <span> | </span>
            {userType === "User" ? (
              <span
                className="cursor-pointer hover:text-black"
                onClick={logout}
              >
                로그아웃
              </span>
            ) : (
              <span
                className="cursor-pointer hover:text-black"
                onClick={() => navigate("/auth/signin")}
              >
                로그인 / 회원가입
              </span>
            )}
            <span> | </span>
            <Link
              to={`/user/${userId}`}
              className="cursor-pointer hover:text-black"
            >
              마이페이지
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex items-center gap-6 text-sm">
            {/* 카테고리: 라우트 아직 없으면 일단 /category로 */}
            <NavLink to="/category" className={navClass}>
              ☰ 카테고리
            </NavLink>

            {/* 경매: /auction 하위 경로들도 활성 유지 */}
            <NavLink to="/auction" className={navClass}>
              경매
            </NavLink>

            {/* 살까말까: 나중에 buy/ 생긴다고 했으니 /buy로 */}
            <NavLink to="/board/buy" className={navClass}>
              살까말까
            </NavLink>

            {/* 버릴까말까: /bye로 */}
            <NavLink to="/board/bye" className={navClass}>
              버릴까말까
            </NavLink>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
