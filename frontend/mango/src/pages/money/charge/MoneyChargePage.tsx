import { useEffect, useState, useRef } from "react";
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

  // 결제 모달 열림 상태를 추적하는 ref
  const isPaymentModalOpenRef = useRef(false);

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

  // 결제 진행 중 뒤로가기 처리
  useEffect(() => {
    const handlePopState = () => {
      console.log('[결제] popstate 이벤트 발생, 모달 상태:', isPaymentModalOpenRef.current);
      if (isPaymentModalOpenRef.current) {
        // 결제 모달이 열려있는 상태에서 뒤로가기 시 페이지 리로드
        console.log('[결제] 뒤로가기 감지 - 페이지 리로드');
        window.location.reload();
      }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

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
                  console.log('[결제] 결제 준비 완료:', readyData);

                  // 결제 모달 열림 상태 설정
                  isPaymentModalOpenRef.current = true;
                  console.log('[결제] 모달 상태 변경:', isPaymentModalOpenRef.current);

                  // 뒤로가기를 가로채기 위한 히스토리 엔트리 추가
                  window.history.pushState({ paymentModal: true }, '', window.location.href);
                  console.log('[결제] 히스토리 엔트리 추가');

                  // ------ '결제하기' 버튼 누르면 결제창 띄우기 ------
                  console.log('[결제] requestPayment 호출 시작');
                  await widgets?.requestPayment({
                    orderId: readyData.orderId,
                    orderName: "망고머니 충전",
                    successUrl: window.location.origin + "/success",
                    failUrl: window.location.origin + "/fail",
                    customerEmail: "", // 필요 시 userInfo에서 이메일 추가 가능
                    customerName: userInfo?.nickname || "고객",
                    customerMobilePhone: userInfo?.phoneNumber || "01000000000",
                  });
                  console.log('[결제] requestPayment 완료 (성공 페이지로 이동)');

                  // 정상 완료 시 모달 닫힘 상태로 설정
                  isPaymentModalOpenRef.current = false;
                } catch (error: any) {
                  // 에러 처리하기
                  console.error('[결제] 에러 발생:', error);

                  // 모달 닫힘 상태로 설정
                  isPaymentModalOpenRef.current = false;

                  // 사용자가 결제를 취소한 경우 (모달 닫기)
                  const errorCode = error.code;
                  console.log('[결제] 에러 코드:', errorCode);

                  if (errorCode === 'USER_CANCEL' || errorCode === 'PAY_PROCESS_CANCELED') {
                    // 사용자 취소는 정상 동작이므로 알림 없이 조용히 처리
                    console.log('[결제] 사용자가 결제를 취소했습니다.');
                  } else {
                    // 실제 에러인 경우에만 알림 표시
                    const serverMessage = error.response?.data?.message || error.message;
                    alert(serverMessage || "결제 준비 중 오류가 발생했습니다.");
                  }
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
