import { Link } from "react-router-dom";

const SignupPage = () => {
  return (
    <main className="flex h-screen">
      <section className="flex-1">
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
              <span className="text-grayscale-strong">회원가입</span>
              <span>하세요</span>
            </h1>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex w-full text-grayscale-warm gap-4">
              <div className="h-px flex-1 mt-3 bg-grayscale-light" />
              <span className="text-sm">간편하게 SNS 회원가입</span>
              <div className="h-px flex-1 mt-3 bg-grayscale-light" />
            </div>
            <div className="flex gap-6 p-4">
              <Link to={import.meta.env.VITE_OAUTH_KAKAO} className="flex h-10">
                <img src="\icons\auth\kakaoIcon.svg" alt="" />
              </Link>
              <Link to={import.meta.env.VITE_OAUTH_NAVER} className="flex h-10">
                <img src="\icons\auth\naverIcon.svg" alt="" />
              </Link>
              <Link
                to={import.meta.env.VITE_OAUTH_GOOGLE}
                className="flex h-10"
              >
                <img src="\icons\auth\googleIcon.svg" alt="" />
              </Link>
            </div>
            <div className="flex gap-4 text-grayscale-warm text-sm">
              <Link to="/auth/signin">로그인</Link>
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

export default SignupPage;
