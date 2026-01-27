import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import Button from "../../components/buttons/Button";

type Role = "BUYER" | "SELLER";

type AuctionInfo = {
  id: number;
  title: string;
  thumbnailUrl?: string;
  startPrice: number;
};

type Delivery = {
  name: string;
  phoneNumber: string;
  zipCode: string;
  address: string;
  addressDetail: string;
  courier?: string | null;
  trackingNumber?: string | null;
};

type BidDetail = {
  bidId: number;
  role: Role;
  auction: AuctionInfo;
  bidPrice: number;
  delivery: Delivery;
  derived: {
    isShipped: boolean;
    isDelivered: boolean;
  };
};

const BidDetailPage = () => {
  const { bidId } = useParams();

  const data: BidDetail = useMemo(() => {
    const asSeller = Number(bidId) % 2 === 0;
    return {
      bidId: Number(bidId ?? 0),
      role: asSeller ? "SELLER" : "BUYER",
      auction: {
        id: 3,
        title: "귀여운 푸들 텀블러 판매합니다.",
        startPrice: 40000,
        // thumbnailUrl: "/images/dummy.png",
      },
      bidPrice: 14342,
      delivery: {
        name: "김싸피",
        phoneNumber: "010-1234-5678",
        zipCode: "34153",
        address: "대전광역시 동구 동서대로 98-39",
        addressDetail: "교동로 207호",
        courier: asSeller ? null : "CJ대한통운",
        trackingNumber: asSeller ? null : "1234567890123",
      },
      derived: {
        isShipped: !asSeller,
        isDelivered: false,
      },
    };
  }, [bidId]);

  const isSeller = data.role === "SELLER";
  const shipped = Boolean(data.delivery.trackingNumber);

  // 판매자: 운송장 입력(더미)
  const [courier, setCourier] = useState<string>(data.delivery.courier ?? "");
  const [trackingNumber, setTrackingNumber] = useState<string>(
    data.delivery.trackingNumber ?? "",
  );

  // 구매자: 복사
  const onCopyTracking = async () => {
    if (!data.delivery.trackingNumber) return;
    await navigator.clipboard.writeText(data.delivery.trackingNumber);
  };

  // 구매자: 배송완료(더미)
  const [delivered, setDelivered] = useState<boolean>(data.derived.isDelivered);

  return (
    <div className="space-y-6">
      <Title />

      <AuctionSummary
        auction={data.auction}
        bidPrice={data.bidPrice}
        bidAt={"01월 14일 오후 1:38:29"}
      />

      {/* 배송지 정보는 구매자/판매자 동일 */}
      <DeliveryInfoSection
        title="배송지 정보"
        info={{
          name: data.delivery.name,
          phoneNumber: data.delivery.phoneNumber,
          zipCode: data.delivery.zipCode,
          address: data.delivery.address,
          addressDetail: data.delivery.addressDetail,
          label: "집",
        }}
      />

      {/* 운송장/배송상태는 역할에 따라 */}
      {isSeller ? (
        <SellerShippingSection
          shipped={shipped}
          courier={courier}
          setCourier={setCourier}
          trackingNumber={trackingNumber}
          setTrackingNumber={setTrackingNumber}
          currentCourier={data.delivery.courier}
          currentTrackingNumber={data.delivery.trackingNumber}
        />
      ) : (
        <BuyerShippingSection
          shipped={shipped}
          delivered={delivered}
          trackingNumber={data.delivery.trackingNumber}
          courier={data.delivery.courier}
          onCopyTracking={onCopyTracking}
          onConfirmDelivered={() => setDelivered(true)}
        />
      )}
    </div>
  );
};

export default BidDetailPage;

const Title = () => {
  return (
    <div className="flex items-center justify-between">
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
  auction,
  bidPrice,
  bidAt,
}: {
  auction: AuctionInfo & { thumbnailUrl?: string };
  bidPrice: number;
  bidAt?: string;
}) => {
  return (
    <SectionShell title="낙찰 상품">
      <div className="flex gap-4 md:gap-6">
        {/* 좌: 이미지 */}
        <div
          className="
            h-20 w-20
            md:h-36 md:w-36
            lg:h-48 lg:w-48
            shrink-0 overflow-hidden rounded-lg bg-gray-100
          "
        >
          {auction.thumbnailUrl ? (
            <img
              src={auction.thumbnailUrl}
              alt={auction.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full" />
          )}
        </div>

        {/* 우: 시간/제목/가격 */}
        <div className="min-w-0 flex-1 flex flex-col text-left">
          <div className="text-xs text-grayscale-warm md:text-sm">
            {bidAt ?? ""}
          </div>

          <div className="mt-1 line-clamp-2 text-sm font-semibold text-grayscale-strong md:mt-2 md:text-lg lg:text-xl">
            {auction.title}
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
  zipCode: string;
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
          {info.name}{" "}
          {info.label ? (
            <span className="font-normal text-primary-accent">
              ({info.label})
            </span>
          ) : null}
        </div>

        <div className="mt-1 text-sm text-gray-600 md:text-base">
          {info.phoneNumber}
        </div>

        <div className="mt-2 text-sm text-gray-700 leading-6 md:text-base">
          ({info.zipCode}) {info.address}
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
  currentCourier,
  currentTrackingNumber,
}: {
  shipped: boolean;
  courier: string;
  setCourier: (v: string) => void;
  trackingNumber: string;
  setTrackingNumber: (v: string) => void;
  currentCourier?: string | null;
  currentTrackingNumber?: string | null;
}) => {
  return (
    <SectionShell title="배송 상태">
      {shipped ? (
        <div className="text-left">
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
      ) : (
        <div className="grid gap-3">
          <input
            value={courier}
            onChange={(e) => setCourier(e.target.value)}
            placeholder="택배사"
            className="h-11 rounded-lg px-3 md:h-12
            border border-grayscale-light  
            focus:outline-none
          focus:border-primary-accent
            focus:ring-1
            focus:ring-primary-accent"
          />
          <div className="flex gap-3">
            <input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="운송장 번호"
              className="h-11 flex-1 rounded-lg px-3 md:h-12
              border border-grayscale-light 
              focus:outline-none
            focus:border-primary-accent
              focus:ring-1
              focus:ring-primary-accent"
            />
            <Button
              variant="primary"
              size="md"
              disabled={!courier.trim() || !trackingNumber.trim()}
              onClick={() => {
                // TODO: POST /bids/:bidId/delivery/tracking
              }}
              className="w-24 md:w-28"
            >
              확인
            </Button>
          </div>
        </div>
      )}
    </SectionShell>
  );
};

const BuyerShippingSection = ({
  shipped,
  delivered,
  trackingNumber,
  courier,
  onCopyTracking,
  onConfirmDelivered,
}: {
  shipped: boolean;
  delivered: boolean;
  trackingNumber?: string | null;
  courier?: string | null;
  onCopyTracking: () => void;
  onConfirmDelivered: () => void;
}) => {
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

          {/* 복사 버튼 */}
          <div w-20>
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

      {/* 배송완료 버튼 */}
      <Button
        variant="primary"
        size="md"
        disabled={delivered || !shipped}
        onClick={onConfirmDelivered}
        className="mt-4"
      >
        {delivered ? "배송완료 처리됨" : "배송완료"}
      </Button>
    </SectionShell>
  );
};
