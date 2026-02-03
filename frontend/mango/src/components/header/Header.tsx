import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import useNotificationStore from "../../store/notification/useNotificationStore";
import { useMemo, useState } from "react";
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
            <div className="flex items-center gap-2 relative">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const keyword = formData.get('keyword') as string;
                  if (keyword.trim()) {
                    addToSearchHistory(keyword.trim(), userId);
                    // focus out to hide history
                    (document.activeElement as HTMLElement).blur();
                    navigate(`/search?keyword=${encodeURIComponent(keyword)}`);
                  }
                }}
                className="relative z-50 w-105 h-10 rounded-full border border-grayscale-light px-4 flex items-center justify-between text-sm text-grayscale-warm focus-within:border-primary-main focus-within:ring-1 focus-within:ring-primary-main bg-white"
              >
                <input 
                  type="text"
                  name="keyword"
                  placeholder="텀블러 경매 나와라 뚝딱!"
                  className="w-full h-full bg-transparent outline-none text-black placeholder:text-grayscale-warm"
                  autoComplete="off"
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={(e) => {
                       // prevent closing if clicking inside history
                       if (!e.currentTarget.form?.contains(e.relatedTarget as Node)) {
                           // Delay slightly to allow click event to register? 
                           // actually react onBlur relatedTarget helps.
                           // But if we click the history item, it's outside input but inside the 'relative' container? 
                           // No, history is absolute.
                           // Actually, simplest is to use a timeout or check relation.
                           // The History component is separate. Let's handle it by checking if relatedTarget is within the container.
                           // But the container is the form?
                           // Let's rely on overlay or carefully structured blur.
                           // A common trick is delay.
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
              
              {/* 최근 검색어 드롭다운 */}
              {isSearchFocused && (
                  <SearchHistory 
                    userId={userId}
                    onSelect={(keyword) => {
                        addToSearchHistory(keyword, userId);
                        navigate(`/search?keyword=${encodeURIComponent(keyword)}`);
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
            <div className={navClass({ isActive: false })}>
               Snap
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
