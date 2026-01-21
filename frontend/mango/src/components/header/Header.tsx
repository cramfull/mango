import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";

const Header = ({ title }: { title?: string }) => {
  const { userType } = useAuthStore();
  const navigate = useNavigate();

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
                <span className="opacity-60">⌕</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-grayscale-warm">
            <span
              className="cursor-pointer hover:text-black"
              onClick={() => {
                // TODO: 글쓰기 페이지 연결
                console.log("write");
              }}
            >
              경매 물품 등록
            </span>
            <span> | </span>
            <span>로그인 / 회원가입</span>
          </div>
        </div>

        {/* 메뉴 라인 */}
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex items-center gap-6 text-sm text-grayscale-warm">
            <span className="font-semibold text-black cursor-pointer">
              ☰ 카테고리
            </span>
            <span className="cursor-pointer hover:text-black">경매</span>
            <span className="cursor-pointer hover:text-black">살까말까</span>
            <span className="cursor-pointer hover:text-black">버릴까말까</span>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
