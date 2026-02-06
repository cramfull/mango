import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import useNotificationStore from "../../store/notification/useNotificationStore";
import { useEffect, useMemo, useState, useRef } from "react";
import { jwtDecode } from "jwt-decode";
import NotificationDropdown from "../notification/NotificationDropdown";
import SearchHistory, { addToSearchHistory } from "./SearchHistory";
import useBoardStore from "../../store/board/useBoardStore";

const navClass = ({ isActive }: { isActive: boolean }) =>
  [
    "relative cursor-pointer hover:text-black transition",
    isActive ? "text-base text-black font-medium" : "text-grayscale-warm",
    // 밑줄(활성)
    isActive
      ? "after:absolute after:left-0 after:-bottom-2 after:h-[2px] after:w-full after:bg-black after:content-['']"
      : "",
  ].join(" ");

const Header = ({ title }: { title?: string }) => {
  const { accessToken, userType, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { userId: routeUserId } = useParams();

  const [notiOpen, setNotiOpen] = useState(false);
  const notiBtnRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [showWarning, setShowWarning] = useState(false);
  const [fading, setFading] = useState(false);

  // Click away for search history
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    if (isSearchFocused) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSearchFocused]);

  // Auth Info
  const userId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    try {
      return jwtDecode<{ userId: number }>(accessToken).userId;
    } catch {
      return null;
    }
  }, [accessToken]);

  const isAuthPage = location.pathname.startsWith("/auth");

  // Route Detection
  const isHome = location.pathname === "/home" || location.pathname === "/";
  const isSearch = location.pathname === "/search";
  const isAuction = location.pathname.startsWith("/auction");
  const isBuy = location.pathname.startsWith("/board/buy");
  const isBye = location.pathname.startsWith("/board/bye");

  // Route Detection for User Sub-pages
  const isUserSubPage = location.pathname.startsWith("/user/") &&
    (location.pathname.includes("/likes") ||
      location.pathname.includes("/sells") ||
      location.pathname.includes("/buys") ||
      location.pathname.includes("/posts") ||
      location.pathname.includes("/recent-auctions") ||
      location.pathname.includes("/recent-posts") ||
      location.pathname.includes("/noti-auctions") ||
      location.pathname.includes("/settings") ||
      location.pathname.includes("/edit"));

  // Determine Title for Lists
  let mobileTitle = title;
  if (!mobileTitle) {
    if (isAuction && !location.pathname.includes("detail"))
      mobileTitle = "경매";
    else if (isBuy && !location.pathname.includes("detail"))
      mobileTitle = "살까말까";
    else if (isBye && !location.pathname.includes("detail"))
      mobileTitle = "버릴까말까";
    else if (isUserSubPage) {
      if (location.pathname.endsWith("/likes")) mobileTitle = "관심 경매";
      else if (location.pathname.endsWith("/sells")) mobileTitle = "판매 내역";
      else if (location.pathname.endsWith("/buys")) mobileTitle = "구매 내역";
      else if (location.pathname.endsWith("/posts")) mobileTitle = "내가 쓴 글";
      else if (location.pathname.endsWith("/recent-auctions")) mobileTitle = "최근 본 경매";
      else if (location.pathname.endsWith("/recent-posts")) mobileTitle = "최근 본 게시글";
      else if (location.pathname.endsWith("/noti-auctions")) mobileTitle = "알림 신청한 경매";
      else if (location.pathname.endsWith("/settings")) mobileTitle = "설정";
      else if (location.pathname.endsWith("/edit")) mobileTitle = "프로필 수정";
      else if (location.pathname.endsWith("/settings/address")) mobileTitle = "주소 관리";
    }
  }

  // Sync keyword with URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("keyword");
    if (q) setKeyword(q);
    else if (isSearch) setKeyword(""); // Reset on search page if no keyword
  }, [location.search, isSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      addToSearchHistory(keyword.trim(), userId);
      const activeEl = document.activeElement as HTMLElement;
      if (activeEl) activeEl.blur();
      navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}&tab=auction-on`);
      setIsSearchFocused(false);
    }
  };

  const handleKeywordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 30) {
      setShowWarning(true);
      setFading(false);
      setTimeout(() => setFading(true), 1000);
      setTimeout(() => setShowWarning(false), 2000);
      return;
    }
    setKeyword(val);
  };

  /* ---------------- Mobile Header Variants ---------------- */

  // 1. Auth Header: Back Button Only
  const AuthMobileHeader = (
    <header className="flex items-center justify-start p-4 bg-background-default md:hidden sticky top-0 z-50">
      <button onClick={() => navigate(-1)}>
        <img
          src="/icons/header/leftArrowIcon.svg"
          alt="back"
          className="w-7 h-7"
        />
      </button>
    </header>
  );

  // 2. Home Header: Logo + Icons
  const HomeMobileHeader = (
    <header className="flex items-center justify-between p-4 bg-background-default md:hidden sticky top-0 z-50">
      <div className="flex items-center">
        <img
          src="/icons/logo/orangeLogo.svg"
          alt="MANGO"
          className="h-6 w-auto cursor-pointer"
          onClick={() => navigate("/home")}
        />
      </div>
      <div className="flex items-center gap-3">
        {/* Search */}
        <button onClick={() => navigate("/search")}>
          <img
            src="/icons/header/searchIcon.svg"
            alt="search"
            className="w-7 h-7"
          />
        </button>
        {/* Bell */}
        {userType === "User" && (
          <button
            onClick={() => navigate("/notifications")}
            className="relative"
          >
            <img
              src="/icons/header/bellIcon.svg"
              alt="noti"
              className="w-7 h-7"
            />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500 border border-white transform translate-x-1/4 -translate-y-1/4" />
            )}
          </button>
        )}
        {/* User */}
        <button
          onClick={() => navigate(userId ? `/user/${userId}` : "/auth/signin")}
        >
          <img
            src="/icons/header/userIcon.svg"
            alt="user"
            className="w-7 h-7"
          />
        </button>
      </div>
    </header>
  );

  // 3. Search Header: Back + Input + X
  const SearchMobileHeader = (
    <header className="flex items-center gap-3 p-4 bg-white md:hidden sticky top-0 z-50 border-b border-grayscale-light">
      <button onClick={() => navigate(-1)}>
        <img
          src="/icons/header/leftArrowIcon.svg"
          alt="back"
          className="w-7 h-7"
        />
      </button>
      <form
        onSubmit={handleSearchSubmit}
        className="flex-1 relative flex items-center"
      >
        <div className="relative w-full h-10 bg-white border border-grayscale-light rounded-full flex items-center px-4">
          <input
            type="text"
            className="flex-1 bg-transparent outline-none text-sm text-black placeholder:text-grayscale-warm"
            placeholder="검색어를 입력하세요"
            value={keyword}
            onChange={handleKeywordChange}
            autoFocus
          />
          {keyword && (
            <button
              type="button"
              onClick={() => setKeyword("")}
              className="p-1 text-grayscale-default hover:text-black transition-colors mr-1 shrink-0"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <button type="submit" className="shrink-0 flex items-center justify-center">
            <img
              src="/icons/header/searchIcon.svg"
              alt="search"
              className="w-7 h-7 opacity-50"
            />
          </button>
        </div>
      </form>
      <button
        onClick={() => {
          setKeyword("");
          navigate(-1);
        }}
      >
        {/* Simple X icon via SVG */}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#111111"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </header>
  );

  // 4. Default Header (Lists, Details): Back + Title + Icons
  const DefaultMobileHeader = (
    <header className="flex items-center justify-between p-4 bg-background-default md:hidden sticky top-0 z-50">
      <div className="w-20 flex justify-start shrink-0">
        <button
          onClick={() => {
            if (isUserSubPage && routeUserId) {
              navigate(`/user/${routeUserId}`);
            } else {
              navigate(-1);
            }
          }}
          className="shrink-0 w-7 h-7 flex items-center justify-center"
        >
          <img
            src="/icons/header/leftArrowIcon.svg"
            alt="back"
            className="w-7 h-7"
          />
        </button>
      </div>

      <div className="absolute left-1/2 -translate-x-1/2 font-medium text-lg text-black">
        {mobileTitle}
      </div>

      <div className="w-20 flex justify-end items-center gap-3 shrink-0">
        {/* Search */}
        <button
          onClick={() => navigate("/search")}
          className="shrink-0 w-7 h-7 flex items-center justify-center"
        >
          <img
            src="/icons/header/searchIcon.svg"
            alt="search"
            className="w-7 h-7"
          />
        </button>
        {userType === "User" && (
          <button
            onClick={() => navigate("/notifications")}
            className="relative shrink-0 w-7 h-7 flex items-center justify-center"
          >
            <img
              src="/icons/header/bellIcon.svg"
              alt="noti"
              className="w-7 h-7"
            />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500 border border-white transform translate-x-1/4 -translate-y-1/4" />
            )}
          </button>
        )}
        {/* User */}
        <button
          onClick={() => navigate(userId ? `/user/${userId}` : "/auth/signin")}
          className="shrink-0 w-7 h-7 flex items-center justify-center"
        >
          <img
            src="/icons/header/userIcon.svg"
            alt="user"
            className="w-7 h-7"
          />
        </button>
      </div>
    </header>
  );

  const { activeType } = useBoardStore();

  return (
    <>
      {/* --- Mobile Render Logic --- */}
      {isSearch
        ? SearchMobileHeader
        : isHome
          ? HomeMobileHeader
          : isAuthPage
            ? AuthMobileHeader
            : DefaultMobileHeader}

      {/* --- Desktop Header (Hidden on Auth Pages) --- */}
      {!isAuthPage && (
        <div className="hidden md:block sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-grayscale-light">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <div className="flex flex-1 items-center gap-6 mr-4">
              <div className="flex items-center shrink-0">
                <img
                  src="/icons/logo/orangeLogo.svg"
                  alt="MANGO"
                  className="h-7 w-auto cursor-pointer"
                  onClick={() => navigate("/")}
                />
              </div>
              <div className="flex items-center gap-2 relative w-full max-w-[420px]" ref={searchRef}>
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative z-50 w-full h-10 rounded-full border border-grayscale-light px-4 flex items-center justify-between text-sm text-grayscale-warm focus-within:border-primary-main focus-within:ring-1 focus-within:ring-primary-main bg-white"
                >
                  <input
                    type="text"
                    name="keyword"
                    value={keyword}
                    onChange={handleKeywordChange}
                    placeholder="텀블러 경매 나와라 뚝딱!"
                    className="w-full h-full bg-transparent outline-none text-black placeholder:text-grayscale-warm"
                    autoComplete="off"
                    onFocus={() => setIsSearchFocused(true)}
                  />
                  {keyword && (
                    <button
                      type="button"
                      onClick={() => setKeyword("")}
                      className="p-1 text-grayscale-default/40 hover:text-grayscale-default transition-colors shrink-0"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  )}
                  <button type="submit" className="ml-1 shrink-0 flex items-center justify-center">
                    <img
                      src="/icons/header/searchIcon.svg"
                      alt="search"
                      className="w-5 h-5 opacity-30 hover:opacity-100 transition"
                    />
                  </button>
                </form>

                {showWarning && (
                  <div
                    className={`absolute left-full ml-4 top-2.5 w-max text-red-500 text-xs font-medium transition-opacity duration-1000 ${fading ? "opacity-0" : "opacity-100"
                      }`}
                  >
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
                      // API 검색 수행
                      const nextTab = "auction-on";
                      navigate(`/search?keyword=${encodeURIComponent(selectedKeyword)}&tab=${nextTab}`);
                      setIsSearchFocused(false);
                    }}
                    onClose={() => setIsSearchFocused(false)}
                  />
                )}
              </div>
            </div>

            {/* Icons */}
            <div className="flex items-center gap-6">
              <Link
                to={"/auction/upload"}
                className="cursor-pointer whitespace-nowrap text-sm text-grayscale-warm hover:text-black"
              >
                경매 물품 등록
              </Link>
              <span className="text-grayscale-warm text-sm"> | </span>
              {userId ? (
                <div className="flex items-center gap-5">
                  {/* 알림 아이콘 */}
                  {userType === "User" && (
                    <div className="relative">
                      <button
                        type="button"
                        className="cursor-pointer relative flex items-center justify-center p-1"
                        onClick={() => setNotiOpen(!notiOpen)}
                        ref={notiBtnRef}
                      >
                        <img
                          src="/icons/header/bellIcon.svg"
                          alt="알림"
                          className="h-6 w-6"
                        />
                        {unreadCount > 0 && (
                          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                            {unreadCount > 99 ? "99+" : unreadCount}
                          </span>
                        )}
                      </button>

                      {notiOpen && (
                        <NotificationDropdown
                          onClose={() => setNotiOpen(false)}
                          ignoreRef={notiBtnRef as React.RefObject<HTMLElement>}
                        />
                      )}
                    </div>
                  )}

                  {/* 유저 아이콘 */}
                  <div className="flex items-center gap-3">
                    <Link to={`/user/${userId}`}>
                      <img
                        src="/icons/header/userIcon.svg"
                        alt="마이페이지"
                        className="h-6 w-6 cursor-pointer"
                      />
                    </Link>
                    {userType === "User" && (
                      <>
                        <span className="text-grayscale-warm text-sm"> | </span>
                        <span
                          className="cursor-pointer whitespace-nowrap text-sm text-grayscale-warm hover:text-black"
                          onClick={() => {
                            logout();
                            navigate("/");
                          }}
                        >
                          로그아웃
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <span
                  className="cursor-pointer text-sm text-grayscale-warm hover:text-black"
                  onClick={() => navigate("/auth/signin")}
                >
                  로그인 / 회원가입
                </span>
              )}
            </div>
          </div>

          <div className="mx-auto max-w-6xl px-4 pb-3">
            <div className="flex items-center gap-6 text-sm">
              {/* 경매 */}
              <NavLink to="/auction" className={navClass}>
                경매
              </NavLink>

              {/* 살까말까 */}
              <NavLink
                to="/board/buy"
                className={({ isActive }) =>
                  navClass({ isActive: isActive || activeType === "BUY" })
                }
              >
                살까말까
              </NavLink>

              {/* 버릴까말까 */}
              <NavLink
                to="/board/bye"
                className={({ isActive }) =>
                  navClass({ isActive: isActive || activeType === "BYE" })
                }
              >
                버릴까말까
              </NavLink>

              {/* Snap */}
              <NavLink to="/snap" className={navClass}>
                Snap
              </NavLink>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
