import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../../components/buttons/Button";
import { fetchSyncSocialCompletion } from "../../../service/core/auth/fetchSocial";
import { useEffect, useState } from "react";
import useAuthStore from "../../../store/auth/useAuthStore";
import SystemModal from "../../../components/modal/SystemModal";

const ProfileSyncPage = () => {
  const navigate = useNavigate();

  const location = useLocation();
  const phoneNum = location.state?.phoneNum;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const { login } = useAuthStore();

  const handleSyncSocial = async (phone: string) => {
    try {
      await fetchSyncSocialCompletion(phone);
      await login();
      setIsModalOpen(true);
    } catch (err: any) {
      console.log(err);
      const serverMessage = err.response?.data?.message;
      alert(serverMessage || "계정 통합에 실패했습니다.");
    }
  };

  const handleConfirm = () => {
    setIsModalOpen(false);
    navigate("/", { state: { syncSuccess: true }, replace: true });
  };

  useEffect(() => {
    if (!phoneNum) {
      navigate("/auth/signin");
    }
  }, [phoneNum]);

  return (
    <main className="p-6 h-full flex flex-col items-center justify-around lg:p-15">
      <div className="flex flex-col gap-14 md:min-w-100">
        <div className="flex flex-col text-center gap-3">
          <h1 className="text-2xl font-bold">이미 가입한 계정이 있어요</h1>
          <div className="flex flex-col">
            <p>원활한 서비스 이용을 위해 계정을 통합할까요?</p>
            <p>여러 로그인 수단을 하나의 계정으로 관리할 수 있어요.</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 w-full sm:max-w-100">
        <Button onClick={() => handleSyncSocial(phoneNum)}>통합하기</Button>
        <Button onClick={() => navigate("/auth/signin")} variant="default">
          로그인하기
        </Button>
      </div>

      {isModalOpen && (
        <SystemModal
          isOpen={isModalOpen}
          onClose={handleConfirm}
          title="계정 통합 완료"
          content="계정 통합이 완료되었습니다."
          buttonText="확인"
        />
      )}
    </main>
  );
};

export default ProfileSyncPage;
