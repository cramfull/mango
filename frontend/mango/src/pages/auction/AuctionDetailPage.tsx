import { useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import ImageCarousel from "../../components/carousel/ImageCarousel";
import Button from "../../components/buttons/Button";
import BottomSheet from "../../components/bottomSheet/BottomSheet";
import SystemModal from "../../components/modal/SystemModal";
import { useEffect, useState, useRef } from "react";
import type { AuctionDetailType } from "../../type/auction/auctions/auctionDetailType";
import ChatContainer from "../../components/chat/ChatContainer";
import BidBottomSheet from "../../components/bottomSheet/BidBottomSheet";
import ChatContent from "../../components/chat/ChatContent";
import ChatInput from "../../components/chat/ChatInput";
import useChatRoom from "../../hooks/useChatRoom";
import {
  deleteAuction,
  getAuctionDetail,
} from "../../service/auction/auctions/fetchAuctionById";
import LinkButton from "../../components/buttons/LinkButton";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import AuctionDetailHeader from "../../components/auction/AuctionDetailHeader";
import BellIcon from "../../assets/common/BellIcon";
import {
  deleteAuctionReminder,
  postAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
import { safeAlert } from "../../utils/errorUtils";

import useAuthStore from "../../store/auth/useAuthStore";

const formatKrw = (n: number) => `${Math.floor(n).toLocaleString()}원`;

const CountingPrice = ({ price }: { price: number }) => {
  const [displayPrice, setDisplayPrice] = useState(price);
  const requestRef = useRef<number>(undefined);
  const startTimeRef = useRef<number>(undefined);
  const startPriceRef = useRef<number>(price);
  const targetPriceRef = useRef<number>(price);

  useEffect(() => {
    targetPriceRef.current = price;
    startPriceRef.current = displayPrice;
    startTimeRef.current = performance.now();

    const animate = (time: number) => {
      if (!startTimeRef.current) startTimeRef.current = time;
      const progress = Math.min((time - startTimeRef.current) / 500, 1); // 500ms duration
      const current = startPriceRef.current + (targetPriceRef.current - startPriceRef.current) * progress;

      setDisplayPrice(current);

      if (progress < 1) {
        requestRef.current = requestAnimationFrame(animate);
      }
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [price]);

  return <>{formatKrw(displayPrice)}</>;
};

const AuctionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 결과 모달 상태
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [resultTitle, setResultTitle] = useState("");
  const [resultContent, setResultContent] = useState("");

  const {
    connected,
    messages,
    sendMessage,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    blockedUntil,
  } = useChatRoom({
    roomId: Number(id),
    onSystemEvent: (status, winnerId, winnerNickname) => {
      console.log(`🔄 Auction Status Changed to: ${status}`);
      if (status === "SOLD") {
        const currentUser = useAuthStore.getState().userInfo;
        const storageKey = `auction_result_${id}`;

        let title = "경매 종료";
        let content = "경매가 종료되었습니다.";

        if (currentUser && winnerId === currentUser.id) {
          title = "낙찰 성공!";
          content = `축하합니다! ${currentUser.nickname}님 낙찰에 성공하셨습니다!`;
        } else if (winnerNickname) {
          content = `낙찰자: ${winnerNickname}`;
        }

        sessionStorage.setItem(storageKey, JSON.stringify({ title, content }));
        window.location.reload();
      } else if (status === "EXPIRED") {
        alert("경매가 유찰되었습니다.");
        window.location.reload();
      } else {
        fetchAuctionDetail(id!);
      }
    }
  });

  const [auctionDetail, setAuctionDetail] = useState<AuctionDetailType | null>(
    null,
  );
  const [bidOn, setBidOn] = useState(false);
  const [fixedBidPrice, setFixedBidPrice] = useState(0);
  const [chatOpened, setChatOpened] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fetchAuctionDetail = async (id: string) => {
    try {
      const response = await getAuctionDetail(id);
      setAuctionDetail(response);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchAuctionDetail(id);

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [id]);

  // 낙찰 결과 확인 (페이지 로드 시)
  useEffect(() => {
    if (!id) return;
    const storageKey = `auction_result_${id}`;
    const storedResult = sessionStorage.getItem(storageKey);

    if (storedResult) {
      try {
        const { title, content } = JSON.parse(storedResult);
        setResultTitle(title);
        setResultContent(content);
        setResultModalOpen(true);
        sessionStorage.removeItem(storageKey); // 한 번 보여주고 삭제
      } catch (e) {
        console.error("Failed to parse auction result", e);
      }
    }
  }, [id]);

  if (loading) return <div className="py-20 text-center">로딩 중...</div>;

  if (!auctionDetail) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 px-4">
        <div className="text-xl font-bold text-grayscale-dark text-center">
          존재하지 않거나 삭제된 경매입니다.
        </div>
        <Button
          onClick={() => navigate("/auction")}
          variant="primary"
          className="w-fit! px-6"
        >
          목록으로 돌아가기
        </Button>
      </div>
    );
  }

  const shareData = {
    title: `${auctionDetail.title}`,
    text: `${auctionDetail.description}`,
    url: window.location.href,
  };

  const handleLinkButton = async () => {
    if (!navigator.share) {
      await navigator.clipboard.writeText(window.location.href);
      return;
    }

    try {
      await navigator.share(shareData);
      console.log("success");
    } catch (err) {
      // 사용자가 취소한 경우도 여기로 옴 (정상)
      console.log("share cancelled or failed", err);
    }
  };

  const handleBidClick = () => {
    if (auctionDetail?.auctionStatus === "OPENED") {
      alert("경매 임박 상태(시작 10분 전)에는 입찰할 수 없습니다. 경매가 시작된 후에 참여해 주세요.");
    } else if (auctionDetail?.auctionStatus === "PROGRESS") {
      setFixedBidPrice(currentPrice);
      setBidOn(true);
    }
  };

  // 날짜 포맷팅 함수
  const formatAuctionDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
    const weekday = weekdays[date.getDay()];
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${year}.${month}.${day}(${weekday}) ${hours}:${minutes}`;
  };

  const formatCountdown = (targetDateString: string) => {
    const targetDate = new Date(targetDateString);
    const diff = targetDate.getTime() - currentTime.getTime();

    if (diff <= 0) return "00:00:00";

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  const calculateCurrentPrice = () => {
    if (!auctionDetail) return 0;
    if (auctionDetail.auctionStatus !== "PROGRESS")
      return auctionDetail.startPrice;

    const start = new Date(auctionDetail.startAt).getTime();
    const now = currentTime.getTime();
    const elapsedSeconds = Math.max(0, Math.floor((now - start) / 1000));

    // 경매 시간 (종료 시간 - 시작 시간) 기준
    const totalDuration = Math.max(1, Math.floor((new Date(auctionDetail.endAt).getTime() - start) / 1000));
    const priceRange = auctionDetail.startPrice - auctionDetail.minPrice;
    const priceDropPerSecond = priceRange / totalDuration;

    const currentPrice = Math.max(
      auctionDetail.minPrice,
      Math.floor(auctionDetail.startPrice - priceDropPerSecond * elapsedSeconds),
    );

    return currentPrice;
  };

  const currentPrice = calculateCurrentPrice();

  const handleDelete = async () => {
    const ok = window.confirm("경매를 삭제하시겠습니까?");
    if (ok) {
      try {
        await deleteAuction(id!);
        navigate("/auction", { replace: true });
      } catch (err: any) {
        console.error("삭제 실패", err);
        const serverMessage = err.response?.data?.message;
        const code = err.response?.data?.code;

        safeAlert(serverMessage, "삭제에 실패했습니다.");

        // 이미 진행 중인 경우 페이지를 새로고침하여 바뀐 상태(STARTED/OPENED 등)를 보여줌
        if (code === "AUCTION_IN_PROGRESS") {
          window.location.reload();
        }
      }
    }
  };

  const handleToggleLike = async () => {
    if (!id || !auctionDetail) return;

    // 1. 낙관적 업데이트 (Optimistic Update)
    setAuctionDetail((prev) =>
      prev
        ? {
          ...prev,
          isLiked: !prev.isLiked,
          likeCount: prev.isLiked ? prev.likeCount - 1 : prev.likeCount + 1,
        }
        : null,
    );

    try {
      if (auctionDetail.isLiked) {
        await deleteAuctionLike(id);
      } else {
        await postAuctionLike(id);
      }

      // Query Cache Update (성공 시 동기화 유지)
      queryClient.setQueryData(["snapList", useAuthStore.getState().userType], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            contents: page.contents.map((c: any) => {
              if (c.type === "AUCTION" && String(c.content.id) === String(id)) {
                return { ...c, content: { ...c.content, isLiked: !auctionDetail.isLiked } };
              }
              return c;
            })
          }))
        };
      });
    } catch (err) {
      console.error("찜하기 토글 실패", err);
      // 실패 시 롤백 (Revert)
      setAuctionDetail((prev) =>
        prev
          ? {
            ...prev,
            isLiked: !prev.isLiked, // 다시 원래대로
            likeCount: prev.isLiked ? prev.likeCount + 1 : prev.likeCount - 1,
          }
          : null,
      );
      safeAlert("찜하기 처리에 실패했습니다.");
    }
  };

  const handleToggleReminder = async () => {
    if (!id || !auctionDetail) return;

    if (auctionDetail.isOwner) {
      alert("내가 올린 경매는 알림 설정을 할 수 없어요");
      return;
    }

    // 1. 낙관적 업데이트
    setAuctionDetail((prev) =>
      prev
        ? {
          ...prev,
          isReminder: !prev.isReminder,
          reminderCount: prev.isReminder
            ? prev.reminderCount - 1
            : prev.reminderCount + 1,
        }
        : null,
    );

    try {
      if (auctionDetail.isReminder) {
        await deleteAuctionReminder(id);
      } else {
        await postAuctionReminder(id);
      }

      queryClient.setQueryData(["snapList", useAuthStore.getState().userType], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            contents: page.contents.map((c: any) => {
              if (c.type === "AUCTION" && String(c.content.id) === String(id)) {
                return { ...c, content: { ...c.content, isReminder: !auctionDetail.isReminder } };
              }
              return c;
            })
          }))
        };
      });
    } catch (err) {
      console.error("알림 토글 실패", err);
      // 실패 시 롤백
      setAuctionDetail((prev) =>
        prev
          ? {
            ...prev,
            isReminder: !prev.isReminder,
            reminderCount: prev.isReminder
              ? prev.reminderCount + 1
              : prev.reminderCount - 1,
          }
          : null,
      );
      safeAlert("알림 설정에 실패했습니다.");
    }
  };

  return (
    <>
      <main className="flex flex-col pb-24 items-center">
        {/* 이미지 배너 */}
        <div className="w-full lg:gap-10 lg:flex lg:max-w-250">
          <div className="lg:flex-3/5">
            <section className="w-full">
              <ImageCarousel
                media={auctionDetail.media}
                auctionStatus={auctionDetail.auctionStatus}
              />
            </section>

            {/* 상세 정보 헤더 */}
            <section>
              <div className="flex flex-col p-4 gap-2 lg:hidden">
                {auctionDetail.auctionStatus === "READY" && (
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 text-xl font-bold text-alert-error text-left px-2">
                      <p>
                        {formatAuctionDate(auctionDetail.openAt)}
                      </p>
                      <p>
                        공개예정
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-lg text-center px-2">
                      <span>
                        시작 가격
                      </span>
                      <span className="font-bold">
                        {formatKrw(auctionDetail.startPrice)}
                      </span>
                    </div>
                  </div>
                )}
                {auctionDetail.auctionStatus === "OPENED" && (
                  <div className="flex flex-col gap-2">
                    <div>
                      <div className="text-xl font-bold text-alert-warning text-left px-2">경매 임박</div>
                      <div className="flex gap-2 items-center text-2xl font-bold text-alert-error text-left px-2">
                        {formatCountdown(auctionDetail.startAt)}
                        <span className="text-xl">
                          이후 시작 예정
                        </span>
                      </div>
                    </div>
                    <div className="w-full flex flex-col justify-center items-center text-alert-warning border border-grayscale-light rounded-lg h-30">
                      <div className="font-semibold">시작 가격</div>
                      <div className="text-2xl font-bold">
                        {formatKrw(auctionDetail.startPrice)}
                      </div>
                    </div>
                    <span className="text-[11px] text-grayscale-warm">※ 입찰 금액은 서버시간 기준으로, 실제 금액과 약간의 차이가 있을 수 있습니다.</span>
                  </div>
                )}
                {auctionDetail.auctionStatus === "PROGRESS" && (
                  <div className="flex flex-col gap-2">
                    <div>
                      <div className="text-xl font-bold text-alert-error text-left px-2">경매 중</div>
                      <div className="flex gap-2 items-center text-2xl font-bold text-alert-error text-left px-2">
                        <span className="text-xl">
                          남은 시간 :
                        </span>
                        {formatCountdown(auctionDetail.endAt)}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="w-full flex flex-col justify-center items-center text-alert-warning border border-grayscale-light rounded-lg h-30 bg-primary-light/10">
                        <div className="font-semibold text-primary-accent">
                          현재 가격
                        </div>
                        <div className="text-3xl font-bold text-primary-accent">
                          <CountingPrice price={currentPrice} />
                        </div>
                      </div>
                      <span className="text-[11px] text-grayscale-warm">※ 입찰 금액은 서버시간 기준으로, 실제 금액과 약간의 차이가 있을 수 있습니다.</span>
                    </div>
                  </div>
                )}
                {auctionDetail.auctionStatus === "EXPIRED" && (
                  <div className="flex flex-col gap-2">
                    <div>
                      <div className="w-full flex flex-col justify-center items-center text-grayscale-dark border border-grayscale-light rounded-lg h-30 bg-grayscale-bg">
                        <div className="font-semibold">판매 종료</div>
                        <div className="text-2xl font-bold">
                          {formatKrw(auctionDetail.minPrice)} (하한가)
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {auctionDetail.auctionStatus === "SOLD" && (
                  <div className="flex flex-col gap-2">
                    <div className="w-full flex flex-col justify-center items-center text-primary-accent border border-grayscale-light rounded-lg h-30 bg-grayscale-bg">
                      <div className="font-semibold">낙찰가</div>
                      <div className="text-2xl font-bold">
                        {formatKrw(auctionDetail.bid?.price || auctionDetail.minPrice)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <AuctionDetailHeader
                title={auctionDetail.title}
                categoryName={auctionDetail.category?.name}
                freshness={auctionDetail.freshness}
                isReady={auctionDetail.auctionStatus === "READY"}
                viewCount={auctionDetail.viewCount}
                likeCount={auctionDetail.likeCount}
                reminderCount={auctionDetail.reminderCount}
                sellerNickname={auctionDetail.seller.nickname}
                sellerAvatarUrl={auctionDetail.seller.profileImageUrl}
                sellerId={auctionDetail.seller.id}
                isOwner={auctionDetail.isOwner}
                isLiked={auctionDetail.isLiked}
                onEdit={() =>
                  navigate(`/auction/edit/${id}`, {
                    state: { detail: auctionDetail },
                  })
                }
                onDelete={handleDelete}
                onToggleLike={handleToggleLike}
              />
              <div className="px-6 py-5">
                <div className="min-h-40 whitespace-pre-wrap text-left text-grayscale-dark break-all">
                  {auctionDetail.description}
                </div>
              </div>
            </section>
          </div>
          <section className="hidden flex-2/5 lg:flex lg:flex-col lg:gap-4 lg:pr-10 lg:py-10 h-fit">
            <div className="flex flex-col gap-5">
              {auctionDetail.auctionStatus === "READY" && (
                <>
                  <div className="flex flex-col gap-1">
                    <div className="text-xl font-bold text-alert-error text-left px-2">
                      {formatAuctionDate(auctionDetail.openAt)} 공개예정
                    </div>
                    <div className="flex items-center gap-2 text-lg text-center px-2">
                      <span>
                        시작 가격
                      </span>
                      <span className="font-bold">
                        {formatKrw(auctionDetail.startPrice)}
                      </span>
                    </div>
                    
                  </div>
                  <div className="w-full flex gap-2 p-6 justify-between items-center border border-grayscale-light rounded-lg lg:h-28">
                    <div className="w-full flex flex-col">
                      <span className="font-semibold text-xl">알림 신청</span>
                      <span className="text-lg font-bold">{`${auctionDetail.reminderCount}명`}</span>
                    </div>
                    <div className="bg-grayscale-light h-full w-px"></div>
                    <div className="w-full flex flex-col">
                      <span className="font-semibold text-xl">신선도</span>
                      <span className="text-lg font-bold text-primary-accent">{`${auctionDetail.freshness}%`}</span>
                    </div>
                  </div>
                  {!auctionDetail.isOwner && (
                    <div className="flex gap-2">
                      <Button
                        variant={auctionDetail.isReminder ? "default" : "primary"}
                        onClick={handleToggleReminder}
                        className="w-full h-12 flex items-center justify-center gap-1 font-bold text-lg"
                      >
                        <span>
                          {auctionDetail.isReminder
                            ? "알림신청 완료"
                            : "알림신청"}
                        </span>
                      </Button>
                      <LinkButton />
                    </div>
                  )}
                </>
              )}
              {auctionDetail.auctionStatus === "OPENED" && (
                <>
                  <div className="flex flex-col gap-1">
                    <div className="text-xl font-bold text-alert-warning text-left px-2">경매 임박</div>
                    <div className="flex gap-2 items-center text-3xl font-bold text-alert-error text-left px-2">
                      {formatCountdown(auctionDetail.startAt)}
                      <span className="text-2xl">
                        이후 시작 예정
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="w-full flex flex-col justify-center items-center text-alert-warning border border-grayscale-light rounded-lg lg:h-30">
                      <div className="font-semibold">시작 가격</div>
                      <div className="text-2xl font-bold">
                        {formatKrw(auctionDetail.startPrice)}
                      </div>
                    </div>
                    <span className="text-[11px] text-grayscale-warm">※ 입찰 금액은 서버시간 기준으로, 실제 금액과 약간의 차이가 있을 수 있습니다.</span>
                  </div>
                </>
              )}
              {auctionDetail.auctionStatus === "PROGRESS" && (
                <>
                  <div className="flex flex-col gap-1">
                    <div className="text-xl font-bold text-alert-error text-left px-2">경매 중</div>
                    <div className="flex gap-2 items-center text-3xl font-bold text-alert-error text-left px-2">
                      <span className="text-2xl">
                        남은 시간 :
                      </span>
                      {formatCountdown(auctionDetail.endAt)}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="w-full flex flex-col justify-center items-center text-alert-warning border border-grayscale-light rounded-lg lg:h-30 bg-primary-light/10">
                      <div className="font-semibold text-primary-accent">
                        현재 가격
                      </div>
                      <div className="text-3xl font-bold text-primary-accent">
                        <CountingPrice price={currentPrice} />
                      </div>
                    </div>
                    <span className="text-[11px] text-grayscale-warm">※ 입찰 금액은 서버시간 기준으로, 실제 금액과 약간의 차이가 있을 수 있습니다.</span>
                  </div>
                </>
              )}
              {auctionDetail.auctionStatus === "EXPIRED" && (
                <div className="flex flex-col gap-2 py-4">
                  <div className="w-full flex flex-col justify-center items-center text-grayscale-dark border border-grayscale-light rounded-lg lg:h-30 bg-grayscale-bg">
                    <div className="font-semibold">판매 종료</div>
                    <div className="text-2xl font-bold">
                      {formatKrw(auctionDetail.minPrice)} (하한가)
                    </div>
                  </div>
                  <div className="w-full h-100 flex justify-center items-center text-lg font-light text-grayscale-warm text-center">
                    이미 종료된 경매입니다
                  </div>
                </div>
              )}
              {auctionDetail.auctionStatus === "SOLD" && (
                <div className="flex flex-col gap-2 py-4">
                  <div className="w-full flex flex-col justify-center items-center text-primary-accent border border-grayscale-light rounded-lg lg:h-30 bg-grayscale-bg">
                    <div className="font-semibold">낙찰가</div>
                    <div className="text-2xl font-bold">
                      {formatKrw(auctionDetail.bid?.price || auctionDetail.minPrice)}
                    </div>
                  </div>
                  <div className="w-full h-100 flex justify-center items-center text-lg font-light text-grayscale-warm text-center">
                    이미 종료된 경매입니다
                  </div>
                </div>
              )}
            </div>
            <div className="lg:h-128">
              {auctionDetail.auctionStatus !== "READY" &&
                auctionDetail.auctionStatus !== "EXPIRED" &&
                auctionDetail.auctionStatus !== "SOLD" && (
                  <ChatContainer
                    connected={connected}
                    messages={messages}
                    sendMessage={sendMessage}
                    fetchNextPage={fetchNextPage}
                    hasNextPage={hasNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    auctionStatus={auctionDetail.auctionStatus}
                    blockedUntil={blockedUntil}
                  />
                )}
            </div>
            {/* 데스크탑 액션 바 */}
            {(auctionDetail.auctionStatus === "OPENED" ||
              auctionDetail.auctionStatus === "PROGRESS") &&
              !auctionDetail.isOwner && (
                <div className="flex items-center gap-1">
                  <Button
                    onClick={handleBidClick}
                    className="flex-1 h-14 text-xl font-bold"
                    disabled={auctionDetail.auctionStatus === "OPENED"}
                  >
                    입찰하기
                  </Button>

                  <LinkButton />
                </div>
              )}
          </section>
        </div>
        {auctionDetail.auctionStatus === "READY" && (
          <div className="fixed inset-x-0 bottom-0 p-3 z-100 bg-white border border-transparent border-t-grayscale-border lg:hidden">
            <div className=" flex w-full gap-2">
              {auctionDetail.isOwner ? (
                <>
                  <Button
                    onClick={() =>
                      navigate(`/auction/edit/${id}`, {
                        state: { detail: auctionDetail },
                      })
                    }
                    variant="default"
                    className="flex-1"
                  >
                    수정하기
                  </Button>
                  <Button
                    onClick={handleDelete}
                    variant="primary"
                    className="flex-1"
                  >
                    삭제하기
                  </Button>
                </>
              ) : (
                <>
                  <LinkButton title={shareData.title} />
                  <Button
                    onClick={handleToggleReminder}
                    variant={auctionDetail.isReminder ? "default" : "primary"}
                    className="flex-1"
                  >
                    <div className="flex items-center justify-center gap-1">
                      <BellIcon
                        color={auctionDetail.isReminder ? "primary" : "white"}
                      />
                      <span>
                        {auctionDetail.isReminder
                          ? "알림신청 완료"
                          : "알림신청"}
                      </span>
                    </div>
                  </Button>
                  <Button
                    onClick={() => {
                      setChatOpened(true);
                    }}
                    variant="default"
                    disabled={true}
                    className="flex-1"
                  >
                    실시간 채팅
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
        {(auctionDetail.auctionStatus === "OPENED" ||
          auctionDetail.auctionStatus === "PROGRESS") && (
            <div className="fixed inset-x-0 bottom-0 p-3 z-51 bg-white border border-transparent border-t-grayscale-border lg:hidden">
              <div className=" flex w-full gap-2 z-100">
                <button onClick={handleLinkButton} className="shrink-0">
                  <img src="/icons/common/linkIcon.svg" alt="share link" />
                </button>
                {/* {auctionDetail.isOwner && auctionDetail.auctionStatus === "OPENED" && (
                  <div className="flex-1 bg-grayscale-light/30 rounded-lg py-2 text-sm font-medium text-grayscale-default text-center">
                    경매 임박 상태에서는 수정할 수 없습니다.
                  </div>
                )} */}
                {!auctionDetail.isOwner && (
                  <Button onClick={handleBidClick} disabled={auctionDetail.auctionStatus === "OPENED"}>입찰하기</Button>
                )}
                <Button
                  onClick={() => {
                    setChatOpened(true);
                  }}
                  variant="default"
                >
                  실시간 채팅
                </Button>
              </div>
            </div>
          )}
      </main>
      {bidOn && (
        <>
          {/* 배경 오버레이 */}
          <div
            className="fixed inset-0 bg-black/40 z-105"
            onClick={() => setBidOn(false)}
          />

          {/* 바텀시트 */}
          <BidBottomSheet
            auctionDetail={auctionDetail}
            currentPrice={fixedBidPrice}
            onClose={() => setBidOn(false)}
            className="z-106"
          />
        </>
      )}
      {chatOpened && (
        <>
          {/* 배경 오버레이 */}
          <div
            className="fixed inset-0 bg-black/40 z-101"
            onClick={() => setChatOpened(false)}
          />

          {/* 바텀시트 */}
          <BottomSheet className="z-102">
            <BottomSheet.Header>{auctionDetail.title}</BottomSheet.Header>
            <BottomSheet.Content>
              <ChatContent
                connected={connected}
                messages={messages}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                auctionStatus={auctionDetail.auctionStatus}
              />
            </BottomSheet.Content>
            <BottomSheet.Footer>
              <ChatInput sendMessage={sendMessage} blockedUntil={blockedUntil} />
            </BottomSheet.Footer>
          </BottomSheet>
        </>
      )}

      {/* 결과 모달 */}
      <SystemModal
        isOpen={resultModalOpen}
        onClose={() => setResultModalOpen(false)}
        title={resultTitle}
        content={resultContent}
      />
    </>
  );
};

export default AuctionDetailPage;
