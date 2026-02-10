import { useEffect, useState } from "react";
import Button from "../buttons/Button";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import useCategories from "../../hooks/useCategories";
import { getDefaultAddress } from "../../service/core/address/fetchDefaultAddress";
import type { Address } from "../../service/core/address/fetchAddresses";
import type { AuctionDetailType } from "../../type/auction/auctions/auctionDetailType";
import { postBids } from "../../service/auction/bids/fetchBids";
import { getUsers } from "../../service/core/users/fetchUsers";

interface BidBottomSheetProps {
  auctionDetail: AuctionDetailType;
  currentPrice: number;
  onClose: () => void;
}

const BidBottomSheet = ({
  auctionDetail,
  currentPrice,
  onClose,
  className = "",
}: BidBottomSheetProps & { className?: string }) => {
  const navigate = useNavigate();

  const { userInfo } = useAuthStore();
  const { categories } = useCategories();
  const [address, setAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(false);

  const [currentBalance, setCurrentBalance] = useState(0);
  const isBalanceLow = currentBalance < currentPrice;

  const categoryName =
    categories?.find((c) => c.id === auctionDetail.category.id)?.name ||
    "카테고리";

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const res = await getDefaultAddress();
        setAddress(res);
      } catch (err) {
        console.error("배송지 정보를 가져오는데 실패했습니다.", err);
      }
    };

    const fetchUser = async () => {
      if (!userInfo?.id) return;
      try {
        const res = await getUsers(String(userInfo.id), true);
        if (res) {
          setCurrentBalance(res.balance ?? 0);
        }
      } catch (err) {
        console.error("사용자 정보를 가져오는데 실패했습니다.", err);
      }
    };

    if (userInfo?.id) {
      fetchAddress();
      fetchUser();
    }
  }, [userInfo?.id, auctionDetail.id]);

  const handleCharge = () => {
    navigate("/money/charge");
  };

  const handleBid = async () => {
    if (isBalanceLow) return;
    setLoading(true);
    try {
      if (!address) {
        alert("기본 배송지 정보가 없습니다.");
        return;
      }
      await postBids(auctionDetail.id, currentPrice, address.id);
      // 입찰 성공 - 서버에서 WebSocket으로 낙찰 이벤트를 전달하면 커스텀 모달이 표시됨
      onClose();
    } catch (err: any) {
      console.error("입찰 실패", err);
      const serverMessage = err.response?.data?.message;
      alert(serverMessage || "입찰에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      className={`fixed flex flex-col inset-x-0 bottom-0 bg-white max-h-[80vh] rounded-t-2xl transition-all z-50 lg:inset-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-120 lg:max-h-[90vh] lg:rounded-2xl lg:shadow-xl ${className}`}
      role="dialog"
      onClick={(e) => e.stopPropagation()}
    >
      {/** bottom sheet header */}
      <div className="px-4 border border-transparent border-b-grayscale-border">
        <div className="flex justify-center py-4 lg:hidden">
          <div className="w-15 h-1 bg-grayscale-light rounded-xl"></div>
        </div>
        <div className="flex justify-between items-center p-3 pt-4">
          <h1 className="text-left text-xl font-bold">입찰하기</h1>
          <button
            onClick={onClose}
            className="hidden lg:block text-grayscale-default hover:text-black"
          >
            <img
              src="/icons/common/closeIcon.svg"
              alt="close"
              className="w-6 h-6"
            />
          </button>
        </div>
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
              <p className="font-bold text-md">{currentBalance.toLocaleString()}원</p>
            </div>
          </div>
          <div className="flex flex-col justify-between items-end">
            <button
              onClick={handleCharge}
              className="w-fit px-4 py-1 border border-grayscale-border rounded-sm hover:bg-gray-50 transition-colors"
            >
              충전
            </button>
            {isBalanceLow && (
              <div className="text-alert-error text-xs font-medium">
                *잔액이 부족합니다
              </div>
            )}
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
          <p className="text-sm font-semibold">{auctionDetail.title}</p>
          <span className="font-light text-grayscale-warm text-sm">
            {categoryName}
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
            <p className="text-sm font-semibold">{address?.name || "사용자"}</p>
            <span className="text-sm px-2.5 bg-primary-main/30 text-primary-accent">
              기본 배송지
            </span>
          </div>
          <span className="font-light text-grayscale-warm text-sm">
            {address
              ? `${address.address} ${address.addressDetail}`
              : "배송지 정보를 불러오는 중..."}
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
        <Button
          onClick={handleBid}
          className={`text-xl font-bold ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={isBalanceLow || loading}
        >
          {loading
            ? "처리 중..."
            : `${currentPrice.toLocaleString()}원 결제하기`}
        </Button>
      </div>
    </section>
  );
};

export default BidBottomSheet;
