import useAuthStore from "../../store/auth/useAuthStore";

interface Amount {
  currency: string;
  value: number;
}

interface MoneyInputProps {
  amount: Amount;
  handleAmount: (value: number) => void;
}

const chargeAmount = [
  {
    text: "1천원",
    value: 1_000,
  },
  {
    text: "5천원",
    value: 5_000,
  },
  {
    text: "1만원",
    value: 10_000,
  },
  {
    text: "5만원",
    value: 50_000,
  },
  {
    text: "10만원",
    value: 100_000,
  },
];

const MoneyInput = ({ amount, handleAmount }: MoneyInputProps) => {
  const { userInfo } = useAuthStore();
  const currentBalance = userInfo?.balance || 0;

  const onChangeAmount = (e: React.ChangeEvent<HTMLInputElement>) => {
    // 특수문자, 글자 제외하고 숫자만 남김
    const val = e.target.value.replace(/[^0-9]/g, "");
    const numericValue = val === "" ? 0 : parseInt(val, 10);
    
    // 최대 금액 200만원 제한
    handleAmount(Math.min(numericValue, 2_000_000));
  };

  const onClickAddAmount = (value: number) => {
    // 최대 금액 200만원 제한
    handleAmount(Math.min(2_000_000, amount.value + value));
  };

  return (
    <section className="flex flex-col gap-3 bg-white text-left p-6">
      <div>
        <h1 className="font-bold text-lg">얼마를 충전하실건가요?</h1>
        <p className="font-light text-sm">
          현재 잔액: {currentBalance.toLocaleString()}원
        </p>
      </div>

      <div className="relative">
        <input
          type="text"
          inputMode="numeric"
          value={amount.value === 0 ? "" : amount.value.toLocaleString()}
          onChange={onChangeAmount}
          placeholder="충전할 금액을 입력해주세요"
          className="w-full border border-grayscale-default p-2 rounded-lg outline-none"
        />

        <div className="mt-2 text-sm">
          {amount.value >= 2_000_000 ? (
            <p className="text-red-500">충전할 수 있는 최대 금액은 200만원입니다.</p>
          ) : amount.value > 0 && amount.value < 1_000 ? (
            <p className="text-orange-500">최소 충전 금액은 1,000원입니다.</p>
          ) : (
            ""
          )}
        </div>

        <div className="max-w-100 flex justify-around p-2">
          {chargeAmount.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onClickAddAmount(item.value)}
              className="w-fit truncate bg-grayscale-border px-2 py-1 rounded-lg"
            >
              {`+${item.text}`}
            </button>
          ))}
        </div>

        {amount.value !== 0 && (
          <button
            type="button"
            onClick={() => handleAmount(0)}
            className="absolute right-3 top-2
                 text-grayscale-muted hover:text-black"
          >
            ✕
          </button>
        )}
      </div>
    </section>
  );
};

export default MoneyInput;
