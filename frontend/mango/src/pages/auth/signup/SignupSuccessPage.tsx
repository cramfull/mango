import { useNavigate } from "react-router-dom";
import Button from "../../../components/buttons/Button";

const SignupSuccessPage = () => {
  const navigate = useNavigate();

  return (
    <main className="p-6 h-full flex flex-col items-center lg:p-15">
      <div className="flex flex-4/5 flex-col justify-center gap-14 md:min-w-100">
        <div className="flex flex-col text-center gap-1">
          <div className="text-4xl">🎉</div>
          <h1 className="text-2xl font-bold">회원가입을 완료했습니다</h1>
          <p className="text-grayscale-600">
            이제 서비스를 자유롭게 이용하실 수 있어요.
          </p>
        </div>
      </div>
      <div className="flex flex-1/5 flex-col gap-2 w-full sm:max-w-100">
        <Button onClick={() => navigate("/")}>서비스 시작하기</Button>
      </div>
    </main>
  );
};

export default SignupSuccessPage;
