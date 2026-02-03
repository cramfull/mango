import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import useNotificationStore from "../../store/notification/useNotificationStore";
import { useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import NotificationDropdown from "../notification/NotificationDropdown";

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    "relative cursor-pointer hover:text-black transition",
    isActive ? "text-black font-semibold" : "text-grayscale-warm",
    // 밑줄(활성)
    isActive
      ? "after:absolute after:left-0 after:-bottom-2 after:h-[2px] after:w-full after:bg-black after:content-['']"
      : "",
  ].join(" ");

import SearchHistory, { addToSearchHistory } from "./SearchHistory";

const Header = ({ title }: { title?: string }) => {
  const { accessToken, userType } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const [notiOpen, setNotiOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const [fading, setFading] = useState(false);

  const userId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    return jwtDecode<{ userId: number }>(accessToken).userId;
  }, [accessToken]);

  const location = useLocation();
  const isAuthPage = location.pathname.startsWith("/auth");

  // Sync keyword with URL if needed (optional, but good UX)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('keyword');
    if (q) setKeyword(q);
    else setKeyword("");
  }, [location.search]);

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
            <div className="flex items-center gap-2 relative">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (keyword.trim()) {
                    addToSearchHistory(keyword.trim(), userId);
                    (document.activeElement as HTMLElement).blur();
                    navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}`);
                  }
                }}
                className="relative z-50 w-105 h-10 rounded-full border border-grayscale-light px-4 flex items-center justify-between text-sm text-grayscale-warm focus-within:border-primary-main focus-within:ring-1 focus-within:ring-primary-main bg-white"
              >
                <input 
                  type="text"
                  name="keyword"
                  value={keyword}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.length > 30) {
                        setShowWarning(true);
                        setFading(false);
                        setTimeout(() => setFading(true), 1000); // Start fading after 1s
                        setTimeout(() => setShowWarning(false), 2000); // Remove after 2s
                        return;
                    }
                    setKeyword(val);
                  }}
                  placeholder="텀블러 경매 나와라 뚝딱!"
                  className="w-full h-full bg-transparent outline-none text-black placeholder:text-grayscale-warm"
                  autoComplete="off"
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={(e) => {
                       if (!e.currentTarget.form?.contains(e.relatedTarget as Node)) {
                           setTimeout(() => setIsSearchFocused(false), 200);
                       }
                  }}
                />
                <button type="submit">
                  <img
                    src="\icons\header\searchIcon.svg"
                    alt="search"
                    className="opacity-30 hover:opacity-100 transition"
                  />
                </button>
              </form>

              {showWarning && (
                  <div className={`absolute left-full ml-4 top-2.5 w-max text-red-500 text-xs font-medium transition-opacity duration-1000 ${fading ? 'opacity-0' : 'opacity-100'}`}>
                      검색어는 30자까지만 입력 가능합니다.
                  </div>
              )}
              
              {/* 최근 검색어 드롭다운 */}
              {isSearchFocused && (
                  <SearchHistory 
                    userId={userId}
                    onSelect={(selectedKeyword) => {
                        setKeyword(selectedKeyword);
                        addToSearchHistory(selectedKeyword, userId);
                        navigate(`/search?keyword=${encodeURIComponent(selectedKeyword)}`);
                        setIsSearchFocused(false);
                    }}
                    onClose={() => setIsSearchFocused(false)}
                  />
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-grayscale-warm relative">
            <Link
              to={"/auction/upload"}
              className="cursor-pointer hover:text-black"
            >
              경매 물품 등록
            </Link>
            <span> | </span>
            {userType === "User" ? (
              <div className="flex items-center gap-4">
                 {/* 알람 아이콘 */}
                 <button 
                    onClick={() => setNotiOpen(prev => !prev)}
                    className="relative"
                 >
                    <img src="/icons/header/bellIcon.svg" alt="알림" className="h-6 w-6 cursor-pointer" />
                    {unreadCount > 0 && (
                      <span className="absolute top-0 right-0 h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-white transform translate-x-1/4 -translate-y-1/4"></span>
                    )}
                 </button>
                 
                 {/* 알림 드롭다운 */}
                 {notiOpen && userId && <NotificationDropdown onClose={() => setNotiOpen(false)} />}
                 
                 {/* 유저 아이콘 */}
                 <Link to={`/user/${userId}`}>
                    <img src="/icons/header/userIcon.svg" alt="마이페이지" className="h-6 w-6 cursor-pointer" />
                 </Link>
              </div>
            ) : (
              <span
                className="cursor-pointer hover:text-black"
                onClick={() => navigate("/auth/signin")}
              >
                로그인 / 회원가입
              </span>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex items-center gap-6 text-sm">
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
            
            {/* Snap: 연결 X */}
            <NavLink to="/snap" className={navClass}>
               Snap
            </NavLink>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
