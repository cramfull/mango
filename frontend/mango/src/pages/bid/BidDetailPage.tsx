import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Button from "../../components/buttons/Button";
import { confirmPurchase, getBidDetail, updateDelivery, registerDeliveryAddress } from "../../service/bid/fetchBid";
import { getAuctionDetail } from "../../service/auction/auctions/fetchAuctionById";
import { getDefaultAddress } from "../../service/core/address/fetchDefaultAddress";
import type { DeliveryUpdateRequest } from "../../type/bid/bidType";
import { normalizeUrl } from "../../utils/urlUtils";
import useAuthStore from "../../store/auth/useAuthStore";
import { safeAlert } from "../../utils/errorUtils";

// Local UI Types (can be kept or refactored)
type Role = "BUYER" | "SELLER";

const BidDetailPage = () => {
  const { bidId } = useParams();
  const { state } = useLocation(); // Retrieve state passed from list
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const bidIdNum = Number(bidId);
  const { userInfo } = useAuthStore();

  // 1. Fetch Bid Detail
  const { data: bidResponse, isLoading: isBidLoading, isError: isBidError, error: bidError } = useQuery({
    queryKey: ['bid', bidIdNum],
    queryFn: () => getBidDetail(bidIdNum),
    enabled: !!bidIdNum,
    retry: 1, // Fail fast to try autorecover
  });

  // Auto-register delivery address if fetch fails (likely due to missing address NPE)
  const [isRecovering, setIsRecovering] = useState(false);

  useEffect(() => {
    // If I am the Seller, I should NOT auto-register my address as delivery address.
    if (state?.isSeller) return;

    if (isBidError && !isRecovering) {
      const recover = async () => {
        setIsRecovering(true);
        try {
          // 1. Get Default Address
          const defaultAddr = await getDefaultAddress();
          if (defaultAddr && defaultAddr.address && defaultAddr.name && defaultAddr.phoneNumber) {
            // 2. Register it to the bid ONLY if valid
            await registerDeliveryAddress(bidIdNum, {
              name: defaultAddr.name,
              phoneNumber: defaultAddr.phoneNumber,
              address: defaultAddr.address,
              addressDetail: defaultAddr.addressDetail || "", // Handle null detail
              zipCode: defaultAddr.zipcode || "", // Handle null zipcode
            });
            // 3. Retry fetch
            queryClient.invalidateQueries({ queryKey: ['bid', bidIdNum] });
          } else {
            console.warn("Auto-recover skipped: No valid default address found.");
          }
        } catch (e) {
          console.error("Auto-recover failed", e);
        } finally {
          // Stop recovering after one attempt
        }
      };
      recover();
    }
  }, [isBidError, bidIdNum, queryClient, state]);

  useEffect(() => {
    if (isBidError && bidError) {
      const err = bidError as any;
      const serverMessage = err.response?.data?.message;
      if (serverMessage) {
        safeAlert(serverMessage);
        navigate(-1);
      }
    }
  }, [isBidError, bidError, navigate]);

  const bidData = bidResponse?.data;

  // Local state for escrowStatus to handle API gap or optimistic update
  // Initialize from API if available, else from navigation state, else default
  const [escrowStatus, setEscrowStatus] = useState<string>(
    bidData?.escrowStatus || state?.escrowStatus || ""
  );

  // Update local status if API data arrives (and has status)
  useEffect(() => {
    if (bidData?.escrowStatus) {
      setEscrowStatus(bidData.escrowStatus);
    } else if (state?.escrowStatus && !escrowStatus) {
      // If API doesn't have it, but state does, rely on state
      // This handles cases where API hasn't updated yet or doesn't return the field
    }
  }, [bidData, state]);


  // 2. Fetch Auction Detail to determine Role (Buyer vs Seller) via isOwner
  const { data: auctionData, isLoading: isAuctionLoading } = useQuery({
    queryKey: ['auction', bidData?.auctionId],
    queryFn: () => getAuctionDetail(String(bidData?.auctionId)),
    enabled: !!bidData?.auctionId,
  });

  // Determine Role
  // If I am the owner of the auction, I am the SELLER of this bid transaction.
  // If I am not the owner, and I can see this page (API allowed), I am likely the BUYER.
  const role: Role | null = auctionData ? (auctionData.isOwner ? "SELLER" : "BUYER") : null;
  const isSeller = role === "SELLER";

  // States for Seller Input
  const [courier, setCourier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  // Initialize input states when data is loaded
  useEffect(() => {
    if (bidData?.delivery?.courier) setCourier(bidData.delivery.courier);
    if (bidData?.delivery?.trackingNumber) setTrackingNumber(bidData.delivery.trackingNumber);
  }, [bidData]);

  // Mutations
  const updateDeliveryMutation = useMutation({
    mutationFn: (data: DeliveryUpdateRequest) => updateDelivery(bidIdNum, data),
    onSuccess: () => {
      const isUpdate = !!bidData?.delivery?.trackingNumber;
      safeAlert(isUpdate ? "운송장 번호가 수정되었습니다." : "운송장 번호가 등록되었습니다.");
      queryClient.invalidateQueries({ queryKey: ['bid', bidIdNum] });
    },
    onError: (err: any) => {
      console.error(err);
      const serverMessage = err.response?.data?.message;
      safeAlert(serverMessage, "운송 정보 등록에 실패했습니다.");
    }
  });

  const confirmPurchaseMutation = useMutation({
    mutationFn: () => confirmPurchase(bidIdNum, bidData?.delivery),
    onSuccess: () => {
      safeAlert("구매가 확정되었습니다.");
      setEscrowStatus("SETTLED"); // Manually update status to reflect confirmed state immediately
      queryClient.invalidateQueries({ queryKey: ['bid', bidIdNum] });
    },
    onError: (err: any) => {
      console.error(err);
      const serverMessage = err.response?.data?.message;
      safeAlert(serverMessage, "구매 확정에 실패했습니다.");
    }
  });

  if (isBidLoading || isAuctionLoading || isRecovering) return <div className="p-6 text-center">로딩 중...</div>;
  if (isBidError || !bidData) return <div className="p-6 text-center">낙찰 정보를 불러올 수 없습니다.</div>;

  const shipped = Boolean(bidData.delivery.trackingNumber);

  const handleUpdateTracking = () => {
    if (!courier.trim() || !trackingNumber.trim()) return;
    updateDeliveryMutation.mutate({ courier, trackingNumber });
  };

  const onCopyTracking = async () => {
    if (!bidData.delivery.trackingNumber) return;
    try {
      await navigator.clipboard.writeText(bidData.delivery.trackingNumber);
      safeAlert("운송장 번호가 복사되었습니다.");
    } catch (e) {
      console.error(e);
    }
  };



  return (
    <div className="space-y-6">
      <Title onBack={() => navigate(`/user/${userInfo?.id}`)} />

      <AuctionSummary
        thumbnailUrl={
          (auctionData?.media && auctionData.media.length > 0)
            ? auctionData.media[0].thumbnailUrl
            : auctionData?.thumbnailUrl
        }
        title={bidData.title}
        bidPrice={bidData.price}
        bidAt={new Date(bidData.createdAt).toLocaleString()}
        onClick={() => navigate(`/auction/detail/${bidData.auctionId}`)}
      />

      {/* 배송지 정보 */}
      <DeliveryInfoSection
        title="배송지 정보"
        info={{
          name: bidData.delivery.name,
          phoneNumber: bidData.delivery.phoneNumber,
          address: bidData.delivery.address,
          addressDetail: bidData.delivery.addressDetail,
          zipCode: "",
          label: bidData.alias || "기본 배송지",
        }}
      />

      {/* 운송장/배송상태 분기 */}
      {isSeller ? (
        <SellerShippingSection
          shipped={shipped}
          courier={courier}
          setCourier={setCourier}
          trackingNumber={trackingNumber}
          setTrackingNumber={setTrackingNumber}
          onUpdate={handleUpdateTracking}
          currentCourier={bidData.delivery.courier}
          currentTrackingNumber={bidData.delivery.trackingNumber}
          escrowStatus={escrowStatus}
        />
      ) : (
        <BuyerShippingSection
          shipped={shipped}
          trackingNumber={bidData.delivery.trackingNumber}
          courier={bidData.delivery.courier}
          escrowStatus={escrowStatus}
          onCopyTracking={onCopyTracking}
          onConfirmDelivered={() => confirmPurchaseMutation.mutate()}
          isLoading={confirmPurchaseMutation.isPending}
        />
      )}
    </div>
  );
};

export default BidDetailPage;

const Title = ({ onBack }: { onBack: () => void }) => {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onBack}
        className="p-1 -ml-1 hover:bg-grayscale-light/20 rounded-full transition-colors flex items-center justify-center"
        aria-label="뒤로 가기"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="text-grayscale-dark"
        >
          <path
            d="M15 18L9 12L15 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <h1 className="text-xl font-semibold md:text-2xl">배송 정보</h1>
    </div>
  );
};

const SectionShell = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  return (
    <section className="bg-white p-4 md:p-6">
      <div className="mb-3 text-sm font-semibold md:text-lg md:mb-4 text-left">
        {title}
      </div>
      <div className="rounded-xl border border-grayscale-light p-4 md:p-6">
        {children}
      </div>
    </section>
  );
};

const AuctionSummary = ({
  thumbnailUrl,
  title,
  bidPrice,
  bidAt,
  onClick,
}: {
  thumbnailUrl?: string;
  title: string;
  bidPrice: number;
  bidAt?: string;
  onClick?: () => void;
}) => {
  return (
    <SectionShell title="낙찰 상품">
      <div 
        className="flex gap-4 md:gap-6"
      >
        {/* 좌: 이미지 */}
        <div
          className="
            h-20 w-20
            md:h-36 md:w-36
            lg:h-48 lg:w-48
            shrink-0 overflow-hidden rounded-lg bg-gray-100
            cursor-pointer
          "
          onClick={onClick}
        >
          {thumbnailUrl ? (
            <img
              src={normalizeUrl(thumbnailUrl)}
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gray-200 flex items-center justify-center text-gray-400 text-xs">No Image</div>
          )}
        </div>

        {/* 우: 시간/제목/가격 */}
        <div className="min-w-0 flex-1 flex flex-col text-left">
          <div className="text-xs text-grayscale-warm md:text-sm">
            {bidAt ?? ""}
          </div>

          <div className="mt-1 line-clamp-2 text-sm font-semibold text-grayscale-strong md:mt-2 md:text-lg lg:text-xl">
            {title}
          </div>

          <div className="mt-auto pb-2 text-lg font-extrabold text-primary-accent md:text-2xl lg:text-3xl">
            {bidPrice.toLocaleString()}원
          </div>
        </div>
      </div>
    </SectionShell>
  );
};

type DeliveryInfo = {
  name: string;
  phoneNumber: string;
  zipCode?: string;
  address: string;
  addressDetail: string;
  label?: string;
};

const DeliveryInfoSection = ({
  title = "배송지 정보",
  info,
}: {
  title?: string;
  info: DeliveryInfo;
}) => {
  return (
    <SectionShell title={title}>
      <div className="text-left">
        <div className="text-sm font-semibold text-gray-900 md:text-base">
          {info.name}
        </div>

        <div className="mt-1 text-sm text-gray-600 md:text-base">
          {info.phoneNumber}
        </div>

        <div className="mt-2 text-sm text-gray-700 leading-6 md:text-base">
          {info.zipCode ? `(${info.zipCode}) ` : ""}{info.address}
          {info.addressDetail ? <> {info.addressDetail}</> : null}
        </div>
      </div>
    </SectionShell>
  );
};

const SellerShippingSection = ({
  shipped,
  courier,
  setCourier,
  trackingNumber,
  setTrackingNumber,
  onUpdate,
  currentCourier,
  currentTrackingNumber,
  escrowStatus,
}: {
  shipped: boolean;
  courier: string;
  setCourier: (v: string) => void;
  trackingNumber: string;
  setTrackingNumber: (v: string) => void;
  onUpdate: () => void;
  currentCourier?: string | null;
  currentTrackingNumber?: string | null;
  escrowStatus: string;
}) => {

  // 수정 모드 상태 (이미 등록된 경우 수정을 위해)
  const [isEditing, setIsEditing] = useState(false);

  // Validation errors
  const [courierError, setCourierError] = useState<string | null>(null);
  const [trackingError, setTrackingError] = useState<string | null>(null);

  // shipped 상태이고 수정 모드가 아니면 조회 모드, 아니면 입력 모드
  const showInput = !shipped || isEditing;

  // Validation logic
  const validateCourier = (value: string): string | null => {
    const hasSpecialChars = /[^a-zA-Z0-9가-힣\s]/.test(value);
    if (hasSpecialChars) {
      return "특수문자는 입력할 수 없습니다";
    }
    return null;
  };

  const validateTrackingNumber = (value: string): string | null => {
    const isNumeric = /^\d*$/.test(value);
    if (!isNumeric && value.length > 0) {
      return "숫자만 입력 가능합니다";
    }
    return null;
  };

  // Handle courier input
  const handleCourierChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Enforce max length
    if (value.length > 20) return;

    setCourier(value);
    setCourierError(validateCourier(value));
  };

  // Handle tracking number input
  const handleTrackingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Enforce max length
    if (value.length > 20) return;

    setTrackingNumber(value);
    setTrackingError(validateTrackingNumber(value));
  };

  // Check if submit should be disabled
  const hasErrors = courierError !== null || trackingError !== null;
  const isEmpty = !courier.trim() || !trackingNumber.trim();
  const isSubmitDisabled = hasErrors || isEmpty;

  return (
    <SectionShell title="배송 상태">
      {!showInput ? (
        <div className="text-left">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-gray-600 md:text-base">운송장 번호</div>
              <div className="mt-2 text-base font-semibold text-gray-900 md:text-lg">
                {currentTrackingNumber}
              </div>
              {currentCourier ? (
                <div className="mt-1 text-sm text-gray-600 md:text-base">
                  {currentCourier}
                </div>
              ) : null}
            </div>
            {escrowStatus !== "SETTLED" && (
              <Button
                variant="default"
                size="sm"
                className="!w-fit px-4"
                onClick={() => setIsEditing(true)}
              >
                수정
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {/* Courier Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-600">택배사</label>
              <span className={`text-xs ${courier.length === 20 ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                ({courier.length}/20)
              </span>
            </div>
            <input
              value={courier}
              onChange={handleCourierChange}
              placeholder="택배사 입력 (예: CJ대한통운)"
              className={`h-11 w-full rounded-lg px-3 md:h-12
              border ${courierError ? 'border-red-500' : 'border-grayscale-light'}
              focus:outline-none
              ${courierError ? 'focus:border-red-500 focus:ring-red-500' : 'focus:border-primary-accent focus:ring-primary-accent'}
              focus:ring-1`}
            />
            {courierError && (
              <p className="mt-1 text-xs text-red-500">{courierError}</p>
            )}
          </div>

          {/* Tracking Number Input */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm text-gray-600">운송장 번호</label>
              <span className={`text-xs ${trackingNumber.length === 20 ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                ({trackingNumber.length}/20)
              </span>
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <input
                  value={trackingNumber}
                  onChange={handleTrackingChange}
                  placeholder="운송장 번호 입력"
                  className={`h-11 w-full rounded-lg px-3 md:h-12
                  border ${trackingError ? 'border-red-500' : 'border-grayscale-light'}
                  focus:outline-none
                  ${trackingError ? 'focus:border-red-500 focus:ring-red-500' : 'focus:border-primary-accent focus:ring-primary-accent'}
                  focus:ring-1`}
                />
                {trackingError && (
                  <p className="mt-1 text-xs text-red-500">{trackingError}</p>
                )}
              </div>
              <div className="flex gap-2">
                {isEditing && (
                  <Button
                    variant="default"
                    size="md"
                    onClick={() => setIsEditing(false)}
                    className="w-24 md:w-28"
                  >
                    취소
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="md"
                  disabled={isSubmitDisabled}
                  onClick={() => {
                    onUpdate();
                    setIsEditing(false);
                  }}
                  className="w-24 md:w-28"
                >
                  등록
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </SectionShell>
  );
};

const BuyerShippingSection = ({
  shipped,
  trackingNumber,
  courier,
  escrowStatus,
  onCopyTracking,
  onConfirmDelivered,
  isLoading,
}: {
  shipped: boolean;
  trackingNumber?: string | null;
  courier?: string | null;
  escrowStatus: string;
  onCopyTracking: () => void;
  onConfirmDelivered: () => void;
  isLoading?: boolean;
}) => {
  const isConfirmed = escrowStatus === "SETTLED";
  const isRefunded = escrowStatus === "REFUNDED";

  return (
    <SectionShell title="배송 상태">
      {!shipped ? (
        <div className="text-left text-sm text-gray-500 md:text-base">
          판매자 발송 후 운송장 번호가 표시됩니다.
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <div className="text-left">
            <div className="text-sm text-gray-600 md:text-base">
              운송장 번호
            </div>
            <div className="mt-1 text-base font-semibold text-gray-900 md:text-lg">
              {trackingNumber}
            </div>
            {courier ? (
              <div className="mt-1 text-sm text-gray-600 md:text-base">
                {courier}
              </div>
            ) : null}
          </div>

          <div className="w-20">
            <Button
              variant="default"
              size="sm"
              onClick={onCopyTracking}
              className="w-auto px-3 shrink-0"
            >
              복사
            </Button>
          </div>
        </div>
      )}

      {/* 배송완료/구매확정 버튼 */}
      <Button
        variant="primary"
        size="md"
        disabled={!shipped || isConfirmed || isRefunded || isLoading}
        onClick={onConfirmDelivered}
        className="mt-4"
      >
        {isConfirmed ? "구매확정" : isRefunded ? "환불됨" : "구매 확정 (배송 완료)"}
      </Button>
    </SectionShell>
  );
};
