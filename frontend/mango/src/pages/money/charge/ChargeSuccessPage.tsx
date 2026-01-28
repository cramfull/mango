import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const ChargeSuccessPage = () => {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // const paymentKey = searchParams.get("paymentKey");
  // const orderId = searchParams.get("orderId");
  // const amount = searchParams.get("amount");

  async function confirm() {
    // 쿼리 파라미터 값이 결제 요청할 때 보낸 데이터와 동일한지 반드시 확인하세요.
    // 클라이언트에서 결제 금액을 조작하는 행위를 방지할 수 있습니다.
    const requestData = {
      orderId: searchParams.get("orderId"),
      amount: searchParams.get("amount"),
      paymentKey: searchParams.get("paymentKey"),
    };

    const response = await fetch("/v1/payments/confirm", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestData),
    });

    const json = await response.json();

    if (!response.ok) {
      // 결제 실패 비즈니스 로직을 구현하세요.
      navigate(`/fail?message=${json.message}&code=${json.code}`);
      return;
    }

    // 결제 성공 비즈니스 로직을 구현하세요.
    if (response.ok) {
      setIsConfirmed(true);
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
              className="w-full p-3 bg-toss-button text-white rounded-lg"
              onClick={confirm}
            >
              결제 승인하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChargeSuccessPage;
