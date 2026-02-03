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
    handleAmount(Number(e.target.value));
  };

  const onClickAddAmount = (value: number) => {
    handleAmount(Math.max(0, amount.value + value));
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
          type="number"
          value={amount.value === 0 ? "" : amount.value}
          onChange={onChangeAmount}
          className="w-full border border-grayscale-default p-2 rounded-lg outline-none"
        />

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
