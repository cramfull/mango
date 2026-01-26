import MangoMoneyIcon from "/icons/user/mangoMoney.svg";
import Button from "../buttons/Button";
import ArrowButton from "../buttons/ArrowButton";

const MyMoneyCard = ({ money }: { money: number }) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl">
          <img src={MangoMoneyIcon} alt="망고 머니" className="w-20 h-20" />
        </div>

        <div>
          <div className="text-md text-left font-semibold text-black/50">
            망고 머니
          </div>
          <div className="text-xl font-extrabold text-primary-accent flex items-center gap-1">
            {money.toLocaleString()}{" "}
            <span className="text-sm font-light">원</span>
            <div>
              <ArrowButton dir="right" className="text-grayscale-light" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="w-35">
          <Button
            size="sm"
            variant="default"
            // disabled
            onClick={() => {}}
            // title="API 연동 전 임시 비활성"
          >
            인출
          </Button>
        </div>

        <div className="w-35">
          <Button
            size="sm"
            variant="primary"
            onClick={() => {
              // 나중에 충전 모달/페이지 연결
            }}
          >
            충전
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MyMoneyCard;
