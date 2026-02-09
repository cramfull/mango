import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import useAuthStore from "../../../store/auth/useAuthStore";
import { postChargeConfirm } from "../../../service/auction/balances/fetchBalance";

const ChargeSuccessPage = () => {
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const { userInfo, setUserInfo } = useAuthStore();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  async function confirm() {
    if (isConfirming) return;
    const orderId = searchParams.get("orderId");
    const amount = searchParams.get("amount");
    const paymentKey = searchParams.get("paymentKey");

    if (!orderId || !amount || !paymentKey) {
      alert("결제 정보가 부족합니다.");
      return;
    }

    setIsConfirming(true);

    try {
      const result = await postChargeConfirm(orderId, paymentKey, Number(amount));
      
      // 결제 성공 시 유저 정보 업데이트 (잔액 반영)
      if (userInfo) {
        setUserInfo({
          ...userInfo,
          balance: result.userBalance, // typo fixed to userBalance in type def
        });
      }
      
      setIsConfirmed(true);
    } catch (err: any) {
      console.error(err);
      const message = err.response?.data?.message || "결제 승인 중 오류가 발생했습니다.";
      const code = err.response?.data?.code || "CONFIRM_ERROR";
      navigate(`/fail?message=${message}&code=${code}`);
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <div className="flex justify-center items-center w-full h-screen">
      {isConfirmed ? (
        <div className="flex justify-center items-center w-full h-screen">
          <div className="flex flex-col justify-evenly items-center w-full min-h-screen">
            <div className="flex flex-col items-center gap-4">
              <img
                src="https://static.toss.im/illusts/check-blue-spot-ending-frame.png"
                width="120"
                height="120"
              />
              <h2 className="font-bold text-xl">결제를 완료했어요</h2>
              <div className="response-section w-100"></div>
              {/** 
          <div className="flex justify-between">
            <span className="response-label">결제 금액</span>
            <span id="amount" className="response-text">
              {amount}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="response-label">주문번호</span>
            <span id="orderId" className="response-text">
              {orderId}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="response-label">paymentKey</span>
            <span id="paymentKey" className="response-text">
              {paymentKey}
            </span>
          </div>
          */}
            </div>

            <div className="w-full flex justify-center gap-4 max-w-80 md:max-w-135">
              <Link
                to={"/money"}
                className="flex-1/2 bg-toss-button text-white p-3 rounded-lg"
              >
                충전 금액 확인하기
              </Link>
              <Link
                to={"/"}
                className="flex-1/2 border border-toss-button text-toss-button p-3 rounded-lg"
              >
                메인으로
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-evenly w-100 max-w-100 min-h-screen">
          <div className="flex flex-col items-center p-15">
            <img
              src="https://static.toss.im/lotties/loading-spot-apng.png"
              width="120"
              height="120"
            />
            <h2 className="font-bold text-xl text-center">
              결제 요청까지 성공했어요.
            </h2>
            <h4 className="text-center description">
              결제 승인하고 완료해보세요.
            </h4>
          </div>
          <div className="w-full p-4">
            <button
              className="w-full p-3 bg-toss-button text-white rounded-lg disabled:bg-gray-400"
              onClick={confirm}
              disabled={isConfirming}
            >
              {isConfirming ? "승인 중..." : "결제 승인하기"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChargeSuccessPage;
