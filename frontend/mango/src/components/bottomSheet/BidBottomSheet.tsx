import { useState } from "react";
import Button from "../buttons/Button";

interface BidContentProps {
  // title: string;
  // category: string;
  // price: number;
  onClose: () => void;
}

const BidBottomSheet = ({ onClose }: BidContentProps) => {
  const [isOpened, setIsOpened] = useState(false);

  return (
    <section
      className="fixed flex flex-col inset-x-0 bottom-0 bg-white max-h-[80vh] rounded-t-2xl touch-none transition-transform z-10"
      role="dialog"
      onClick={(e) => e.stopPropagation()}
    >
      {/** bottom sheet header */}
      <div
        onClick={() => {
          if (isOpened) {
            setIsOpened(false);
          } else {
            setIsOpened(true);
          }
        }}
        className="px-4 border border-transparent border-b-grayscale-border cursor-pointer"
      >
        <div className="flex justify-center py-4">
          <div className="w-15 h-1 bg-grayscale-light rounded-xl"></div>
        </div>
        <h1 className="text-left text-xl font-bold p-3">입찰하기</h1>
        <div className="flex justify-between px-2 py-4">
          <div className="flex gap-4">
            <img
              src="/icons/auction/charge/chargeMangoIcon.svg"
              alt="mango money charge"
            />
            <div className="flex flex-col text-left">
              <h1 className="text-primary-accent text-lg font-bold">
                MANGO MONEY
              </h1>
              <p className="font-light text-sm">잔여 금액</p>
              <p className="font-bold text-md">0원</p>
            </div>
          </div>
          <div className="flex flex-col justify-between items-end">
            <button className="w-fit px-4 py-1 border border-grayscale-border rounded-sm">
              충전
            </button>
            <div className="text-alert-error">*잔액이 부족합니다</div>
          </div>
        </div>
      </div>

      {/** bottom sheet content */}
      <div
        className="flex gap-2 p-4 scrollbar-hide 
        overflow-y-auto border border-transparent border-b-grayscale-border"
      >
        <img src="/icons/auction/bid/paperIcon.svg" alt="paper icon" />
        <div className="flex flex-col text-left">
          <p className="text-sm font-semibold">
            귀여운 푸들 텀블러 판매합니다.
          </p>
          <span className="font-light text-grayscale-warm text-sm">
            카테고리
          </span>
        </div>
      </div>
      <div
        className="flex gap-2 p-4 scrollbar-hide 
        overflow-y-auto border border-transparent border-b-grayscale-border"
      >
        <img src="/icons/auction/bid/pinIcon.svg" alt="pin icon" />
        <div className="flex flex-col text-left">
          <div className="flex gap-3">
            <p className="text-sm font-semibold">김싸피</p>
            <span className="text-sm px-2.5 bg-primary-main/30 text-primary-accent">
              기본 배송지
            </span>
          </div>
          <span className="font-light text-grayscale-warm text-sm">
            대전 유성구 동서대로 98-39, ...
          </span>
        </div>
      </div>
      <div className="flex gap-2 px-6 pt-4">
        <span className="text-left font-light text-grayscale-warm text-sm">
          망고는 중고거래에 대한 통신판매중개자로서 상품정보 및 거래에 대한
          책임을 지지 않습니다. 주문내용을 확인했으며, 구매조건, 입찰
          서비스(망고(주)) 및 결제에 동의합니다
        </span>
      </div>
      <div className="p-4">
        <Button onClick={() => {}} className="text-xl font-bold">
          14,324원 결제하기
        </Button>
      </div>
    </section>
  );
};

export default BidBottomSheet;
