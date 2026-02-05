import { useEffect, useState } from "react";
import {
  loadTossPayments,
  type TossPaymentsWidgets,
} from "@tosspayments/tosspayments-sdk";
import MoneyInput from "../../../components/charge/MoneyInput";
import useAuthStore from "../../../store/auth/useAuthStore";
import { postChargeReady } from "../../../service/auction/balances/fetchBalance";

const clientKey = import.meta.env.VITE_TOSS_CLIENT_KEY;
const customerKey = import.meta.env.VITE_TOSS_CUSTOMER_KEY;

const MoneyChargePage = () => {
  const { userInfo } = useAuthStore();
  const [amount, setAmount] = useState({
    currency: "KRW",
    value: 0,
  });

  const [ready, setReady] = useState(false);
  const [widgets, setWidgets] = useState<TossPaymentsWidgets | null>(null);

  useEffect(() => {
    async function fetchPaymentWidgets() {
      // ------  결제위젯 초기화 ------
      const tossPayments = await loadTossPayments(clientKey);
      // 회원 결제
      const widgets = tossPayments.widgets({
        customerKey,
      });
      // 비회원 결제
      // const widgets = tossPayments.widgets({ customerKey: ANONYMOUS });

      setWidgets(widgets);
    }

    fetchPaymentWidgets();
  }, [clientKey, customerKey]);

  useEffect(() => {
    async function renderPaymentWidgets() {
      if (widgets == null) {
        return;
      }
      // ------ 주문의 결제 금액 설정 ------
      /**
       * 위젯의 결제금액을 결제하려는 금액으로 초기화하세요.
       * renderPaymentMethods, renderAgreement, requestPayment 보다 반드시 선행되어야 합니다.
       * @docs https://docs.tosspayments.com/sdk/v2/js#widgetssetamount
       */
      await widgets.setAmount(amount);

      await Promise.all([
        // ------  결제 UI 렌더링 ------
        widgets.renderPaymentMethods({
          selector: "#payment-method",
          variantKey: "DEFAULT",
        }),
        // ------  이용약관 UI 렌더링 ------
        widgets.renderAgreement({
          selector: "#agreement",
          variantKey: "AGREEMENT",
        }),
      ]);

      setReady(true);
    }

    renderPaymentWidgets();
  }, [widgets]);

  useEffect(() => {
    if (widgets == null) {
      return;
    }

    widgets.setAmount(amount);
  }, [widgets, amount]);

  return (
    <div className="flex flex-col gap-2">
      <MoneyInput
        amount={amount}
        handleAmount={(value: number) => {
          setAmount((prev) => ({
            ...prev,
            value,
          }));
        }}
      />
      <div className="bg-white">
        <div className="w-full">
          {/* 결제 UI */}
          <div id="payment-method" />
          {/* 이용약관 UI */}
          <div id="agreement" />

          {/* 결제하기 버튼 */}
          <div className="w-full px-6 py-4">
            <button
              className="w-full p-2 bg-primary-accent text-white rounded-lg disabled:bg-grayscale-light"
              disabled={!ready || amount.value < 1_000}
              onClick={async () => {
                try {
                  // 결제 전 서버에 결제 준비 요청 (orderId 생성)
                  const readyData = await postChargeReady(amount.value);

                  // 뒤로가기 방지용 가짜 히스토리
                  window.history.pushState(null, document.title, window.location.href);

                  // ------ '결제하기' 버튼 누르면 결제창 띄우기 ------
                  await widgets?.requestPayment({
                    orderId: readyData.orderId,
                    orderName: "망고머니 충전",
                    successUrl: window.location.origin + "/success",
                    failUrl: window.location.origin + "/fail",
                    customerEmail: "", // 필요 시 userInfo에서 이메일 추가 가능
                    customerName: userInfo?.nickname || "고객",
                    customerMobilePhone: userInfo?.phoneNumber || "01000000000",
                  });
                } catch (error: any) {
                  // 에러 처리하기
                  console.error(error);
                  const serverMessage = error.response?.data?.message;
                  alert(serverMessage || "결제 준비 중 오류가 발생했습니다.");

                  // 에러 시 가짜 히스토리 지움
                  window.history.back();
                }
              }}
            >
              결제하기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoneyChargePage;
