// src/pages/money/withdraw/MoneyWithdrawFlow.tsx
import { useEffect, useMemo, useState } from "react";
import Button from "../../../components/buttons/Button";
import useAuthStore from "../../../store/auth/useAuthStore";
import { postBalanceTransfer } from "../../../service/core/balance/fetchUserBalance";

type Bank = { code: string; name: string };
type Step = "form" | "amount" | "done";
type Presentation = "page" | "modal";

const BANKS: Bank[] = [
  { code: "hana", name: "하나은행" },
  { code: "kb", name: "국민은행" },
  { code: "shinhan", name: "신한은행" },
  { code: "woori", name: "우리은행" },
  { code: "nh", name: "농협" },
  { code: "kakao", name: "카카오뱅크" },
  { code: "toss", name: "토스뱅크" },
];

const onlyDigits = (v: string) => v.replace(/\D/g, "");
const formatKrw = (n: number) => n.toLocaleString("ko-KR") + "원";

const useIsWeb = () => {
  const [isWeb] = useState<boolean>(() => window.innerWidth >= 1024);
  return isWeb;
};

type WithdrawFlowProps = {
  presentation: Presentation;

  balance: number;
  onBalanceChange?: (nextBalance: number) => void;

  // modal일 때 닫기/완료 처리
  onRequestClose?: () => void;
  onDone?: () => void;
};

const MIN_AMOUNT = 1000;
const MAX_AMOUNT = 2000000;

export function WithdrawFlow({
  presentation,
  balance,
  onBalanceChange,
  onRequestClose,
  onDone,
}: WithdrawFlowProps) {
  const isWeb = useIsWeb();
  const { userInfo, setUserInfo } = useAuthStore();

  const [step, setStep] = useState<Step>("form");
  const [account, setAccount] = useState("");
  const [bankCode, setBankCode] = useState("");

  const bank = useMemo(
    () => BANKS.find((b) => b.code === bankCode),
    [bankCode],
  );

  const [amountStr, setAmountStr] = useState("");
  const amount = useMemo(() => Number(amountStr || "0"), [amountStr]);

  const [errorMsg, setErrorMsg] = useState("");
  const [doneBalance, setDoneBalance] = useState<number>(balance);
  const [isLoading, setIsLoading] = useState(false);

  // 모달로 재사용 시: 부모에서 컴포넌트를 unmount/remount 하게 만들면(권장) 이 effect 없어도 됨.
  // 그래도 안전하게: balance가 바뀌면 doneBalance 동기화
  useEffect(() => {
    setDoneBalance(balance);
  }, [balance]);

  const isAccountValid = useMemo(() => {
    const len = account.length;
    return len >= 10 && len <= 20;
  }, [account]);

  const canGoNext = Boolean(bankCode) && isAccountValid;

  const appendDigit = (d: string) => {
    setAmountStr((prev: string) => {
      const raw = (prev + d).replace(/^0+/, "");
      if (raw.length > 9) return prev; // 안전장치

      const nextNum = Number(raw || "0");
      if (nextNum > balance) {
        setErrorMsg("보유 망고머니를 초과했어요.");
        return String(balance);
      }
      if (nextNum > MAX_AMOUNT) {
        setErrorMsg(`최대 ${formatKrw(MAX_AMOUNT)}까지 인출 가능해요.`);
        return String(MAX_AMOUNT);
      }

      setErrorMsg("");
      return raw;
    });
  };

  const backspace = () => {
    setErrorMsg("");
    setAmountStr((prev: string) => prev.slice(0, -1));
  };

  const canSubmit = useMemo(() => {
    if (!bank) return false;
    if (!isAccountValid) return false;
    if (amount < MIN_AMOUNT) return false;
    if (amount > MAX_AMOUNT) return false;
    if (amount > balance) return false;
    return true;
  }, [bank, isAccountValid, amount, balance]);

  const submit = async () => {
    if (isLoading || !bank) return;
    setErrorMsg("");

    if (!canSubmit) {
      if (amount < MIN_AMOUNT) setErrorMsg(`최소 ${formatKrw(MIN_AMOUNT)}부터 가능해요.`);
      else if (amount > balance) setErrorMsg("보유 망고머니를 초과했어요.");
      else if (amount > MAX_AMOUNT) setErrorMsg(`최대 ${formatKrw(MAX_AMOUNT)}까지 가능해요.`);
      else setErrorMsg("인출 정보를 확인해 주세요.");
      return;
    }

    try {
      setIsLoading(true);
      const data = await postBalanceTransfer(amount, bank.name, account);

      // Update global balance
      if (userInfo) {
        setUserInfo({
          ...userInfo,
          balance: data.balance
        });
      }

      setDoneBalance(data.balance);
      onBalanceChange?.(data.balance);
      setStep("done");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "인출 처리 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const requestClose = () => {
    onRequestClose?.();
  };

  const done = () => {
    onDone?.();
    if (presentation === "modal") requestClose();
  };

  const Overlay = ({
    onClose,
    children,
  }: {
    onClose: () => void;
    children: React.ReactNode;
  }) => (
    <div className="fixed inset-0 z-100 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 w-full h-full pointer-events-none">
        {children}
      </div>
    </div>
  );

  const Header = ({
    title,
    onClose,
  }: {
    title: string;
    onClose: () => void;
  }) => (
    <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
      <div className="text-base font-semibold">{title}</div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-md px-2 py-1 text-sm text-gray-500 active:bg-gray-100"
      >
        닫기
      </button>
    </div>
  );

  const AmountPanel = () => (
    <div className={isWeb ? "px-6 pb-6 pt-6" : "px-6 pb-6 pt-3"}>
      {!isWeb && (
        <div className="mx-auto h-1.5 w-12 rounded-full bg-gray-200" />
      )}

      <div className="mt-2 text-center">
        <div className="text-sm font-medium">송금</div>

        <div className="mt-8 text-sm font-semibold text-gray-700">
          내 계좌로
        </div>
        <div className="mt-1 text-xs text-gray-400">
          {bank?.name ?? ""} {account || ""}
        </div>

        <div className="mt-6 text-4xl font-bold">{formatKrw(amount)}</div>
        <div className="mt-2 text-xs text-gray-500">
          보유 망고머니: {formatKrw(balance)}
        </div>

        {errorMsg && (
          <div className="mt-3 text-sm text-red-500">{errorMsg}</div>
        )}
      </div>

      <div className="mt-10 grid grid-cols-3 gap-4 text-xl font-semibold">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"].map((k) => (
          <button
            key={k}
            type="button"
            className="h-12 rounded-lg active:bg-gray-100"
            onClick={() => {
              if (k === "00" && amountStr === "") return;
              appendDigit(k);
            }}
          >
            {k}
          </button>
        ))}
        <button
          type="button"
          className="h-12 rounded-lg active:bg-gray-100"
          onClick={backspace}
          aria-label="backspace"
        >
          ←
        </button>
      </div>

      <div className="mt-6">
        <Button
          variant="primary"
          size="md"
          className="w-full"
          disabled={!canSubmit}
          onClick={submit}
        >
          보내기
        </Button>
      </div>
    </div>
  );

  const DonePanel = () => (
    <div className="px-6 pb-6 pt-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-300/80">
        ✓
      </div>
      <div className="mt-5 text-center text-2xl font-bold">송금 완료</div>
      <div className="mt-2 text-center text-sm text-gray-500">
        잔액: {formatKrw(doneBalance)}
      </div>

      <div className="mt-6">
        <Button variant="primary" size="md" className="w-full" onClick={done}>
          확인
        </Button>
      </div>
    </div>
  );

  // -------------------------
  // page presentation
  // -------------------------
  if (presentation === "page") {
    return (
      <div className="relative mx-auto max-w-5xl px-4 md:px-12 lg:px-24">
        <section className="pt-8">
          <h1 className="text-xl font-semibold">어디로 송금할까요?</h1>
          <p className="mt-2 text-sm text-gray-500">
            송금할 계좌번호를 입력해 주세요.
          </p>

          <div className="mt-6 space-y-3">
            <input
              value={account}
              onChange={(e) => setAccount(onlyDigits(e.target.value))}
              inputMode="numeric"
              placeholder="계좌번호 입력"
              maxLength={20}
              className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
            />

            <div className="relative">
              <select
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value)}
                className="w-full appearance-none rounded-md border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
              >
                <option value="" disabled>
                  은행 선택
                </option>
                {BANKS.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                ▾
              </div>
            </div>

            <div className="pt-3">
              <Button
                variant="primary"
                size="md"
                disabled={!canGoNext}
                onClick={() => {
                  if (!canGoNext) return;
                  setAmountStr("");
                  setErrorMsg("");
                  setStep("amount");
                }}
                className="w-full"
              >
                다음
              </Button>
            </div>
          </div>
        </section>

        {step === "amount" && (
          <Overlay onClose={() => setStep("form")}>
            {isWeb ? (
              <div className="absolute inset-0 flex items-center justify-center px-6 pointer-events-none">
                <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lg pointer-events-auto">
                  <Header title="인출" onClose={() => setStep("form")} />
                  <AmountPanel />
                </div>
              </div>
            ) : (
              <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-md rounded-t-2xl bg-white shadow-lg pointer-events-auto">
                <AmountPanel />
              </div>
            )}
          </Overlay>
        )}

        {step === "done" && (
          <div className="fixed inset-0 z-100 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={done} />
            <div
              className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <DonePanel />
            </div>
          </div>
        )}
      </div>
    );
  }

  // -------------------------
  // modal presentation
  // -------------------------
  return (
    <div className="fixed inset-0 z-100">
      <div className="absolute inset-0 bg-black/40" onClick={requestClose} />

      <div
        className="absolute inset-0 flex items-center justify-center px-6"
        onClick={requestClose}
      >
        <div
          className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <Header title="인출" onClose={requestClose} />

          {step === "form" && (
            <div className="px-6 pb-6 pt-6">
              <div className="space-y-3">
                <input
                  value={account}
                  onChange={(e) => setAccount(onlyDigits(e.target.value))}
                  inputMode="numeric"
                  placeholder="계좌번호 입력"
                  maxLength={20}
                  className="w-full rounded-md border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />

                <div className="relative">
                  <select
                    value={bankCode}
                    onChange={(e) => setBankCode(e.target.value)}
                    className="w-full appearance-none rounded-md border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-400"
                  >
                    <option value="" disabled>
                      은행 선택
                    </option>
                    {BANKS.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    ▾
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  disabled={!canGoNext}
                  onClick={() => {
                    if (!canGoNext) return;
                    setAmountStr("");
                    setErrorMsg("");
                    setStep("amount");
                  }}
                  className="w-full"
                >
                  다음
                </Button>
              </div>
            </div>
          )}

          {step === "amount" && <AmountPanel />}
          {step === "done" && <DonePanel />}
        </div>
      </div>
    </div>
  );
}
