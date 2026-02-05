import MangoMoneyIcon from "/icons/user/mangoMoney.svg";
import Button from "../buttons/Button";
import ArrowButton from "../buttons/ArrowButton";

type Props = {
  money: number;
  view?: "web" | "app";

  onWithdraw?: () => void;
  onCharge?: () => void;
  onOpenDetail?: () => void;
  showDetailArrow?: boolean;
};

const MyMoneyCard = ({
  money,
  view = "web",
  onWithdraw,
  onCharge,
  onOpenDetail,
  showDetailArrow = true,
}: Props) => {
  const ClickWrapper = ({ children }: { children: React.ReactNode }) => {
    if (!onOpenDetail) return <div>{children}</div>;
    return (
      <button
        type="button"
        onClick={() => onOpenDetail?.()}
        className="text-left transition-transform active:scale-95 flex items-center cursor-pointer"
      >
        {children}
      </button>
    );
  };

  return (
    <div
      className={
        view === "app"
          ? "flex flex-col gap-4"
          : "flex items-center justify-between"
      }
    >
      <ClickWrapper>
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 rounded-2xl">
            <img src={MangoMoneyIcon} alt="망고 머니" className="h-20 w-20" />
          </div>

          <div>
            <div className="text-md text-left font-semibold text-black/50">
              망고 머니
            </div>

            <div className="flex items-center gap-1 text-xl font-extrabold text-primary-accent">
              {money.toLocaleString()}{" "}
              <span className="text-sm font-light">원</span>
              {showDetailArrow && (
                <ArrowButton dir="right" className="text-grayscale-light" />
              )}
            </div>
          </div>
        </div>
      </ClickWrapper>

      <div
        className={
          view === "app" ? "flex gap-2 w-full" : "flex flex-col w-40 gap-1"
        }
      >
        <Button
          size="sm"
          variant="default"
          className={view === "app" ? "flex-1" : "w-80"}
          onClick={() => onWithdraw?.()}
          disabled={!onWithdraw}
        >
          인출
        </Button>

        <Button
          size="sm"
          variant="primary"
          className={view === "app" ? "flex-1" : "w-80"}
          onClick={() => onCharge?.()}
          disabled={!onCharge}
        >
          충전
        </Button>
      </div>
    </div>
  );
};

export default MyMoneyCard;
