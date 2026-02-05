import { Link } from "react-router-dom";

const SigninPage = () => {
  return (
    <main className="flex h-screen">
      <section className="relative flex-1">
        <Link
          to="/"
          className="absolute top-4 left-4 text-grayscale-warm font-bold text-sm hover:text-grayscale-strong transition-colors"
        >
          ← 메인으로
        </Link>
        <div className="flex flex-col h-full justify-around p-8 mx-4 sm:mx-10">
          <div>
            <img
              className="h-12 mb-3"
              src="/icons/logo/yellowLogo.svg"
              alt="logo"
            />
            <h1 className="flex flex-wrap text-left text-2xl font-bold text-grayscale-warm leading-tight">
              <span className="mr-1 text-grayscale-strong">망</span>
              <span className="mr-1">설이지</span>
              <span>말</span>
              <span className="mr-1 text-grayscale-strong">고</span>
              <span className="w-full"></span>
              <span className="mr-1 text-grayscale-strong">간편하게</span>
              <span className="text-grayscale-strong">로그인</span>
              <span>하세요</span>
            </h1>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex w-full text-grayscale-warm gap-4">
              <div className="h-px flex-1 mt-3 bg-grayscale-light" />
              <span className="text-sm">간편하게 SNS 로그인</span>
              <div className="h-px flex-1 mt-3 bg-grayscale-light" />
            </div>
            <div className="flex gap-6 p-4">
              <a href={import.meta.env.VITE_OAUTH_KAKAO} className="flex h-10">
                <img src="\icons\auth\kakaoIcon.svg" alt="" />
              </a>
              <a href={import.meta.env.VITE_OAUTH_NAVER} className="flex h-10">
                <img src="\icons\auth\naverIcon.svg" alt="" />
              </a>
              <a href={import.meta.env.VITE_OAUTH_GOOGLE} className="flex h-10">
                <img src="\icons\auth\googleIcon.svg" alt="" />
              </a>
            </div>
            <div className="flex gap-4 text-grayscale-warm text-sm">
              <Link to="/auth/signup">회원가입</Link>
              <span className="w-px bg-grayscale-light my-1" />
              <div>문의하기</div>
            </div>
          </div>
        </div>
      </section>
      <section className="hidden flex-1 bg-linear-to-r from-primary-main to-secondary-main md:block"></section>
    </main>
  );
};

export default SigninPage;
