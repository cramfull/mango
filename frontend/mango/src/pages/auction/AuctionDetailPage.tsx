import { useNavigate, useParams } from "react-router-dom";
import ImageCarousel from "../../components/carousel/ImageCarousel";
import Button from "../../components/buttons/Button";
import BottomSheet from "../../components/bottomSheet/BottomSheet";
import { useEffect, useState } from "react";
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
import LikeButton from "../../components/buttons/LikeButton";
import LinkButton from "../../components/buttons/LinkButton";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";

const AuctionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    connected,
    messages,
    sendMessage,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useChatRoom({
    roomId: Number(id),
  });

  const [auctionDetail, setAuctionDetail] = useState<AuctionDetailType | null>(
    null,
  );
  const [bidOn, setBidOn] = useState(false);
  const [chatOpened, setChatOpened] = useState(false);

  const [isAlarm, setIsAlarm] = useState(false);
  const [loading, setLoading] = useState(true);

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
  }, []);

  if (loading) return <div>로딩 중...</div>;
  if (!auctionDetail) return <div>데이터를 찾을 수 없습니다.</div>;

  const shareData = {
    title: `${auctionDetail.title}`,
    text: `${auctionDetail.description}`,
    url: window.location.href,
  };

  // const handleBidClose = () => {
  //   setBidOn(false);
  // };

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
      alert("지금은 입찰할 수 없습니다.");
    } else if (auctionDetail?.auctionStatus === "PROGRESS") {
      setBidOn(true);
    }
  };

  // 날짜 포맷팅 함수
  // const formatAuctionDate = (dateString: string) => {
  //   const date = new Date(dateString);
  //   const month = String(date.getMonth() + 1).padStart(2, "0");
  //   const day = String(date.getDate()).padStart(2, "0");
  //   const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  //   const weekday = weekdays[date.getDay()];
  //   const hours = String(date.getHours()).padStart(2, "0");
  //   const minutes = String(date.getMinutes()).padStart(2, "0");

  //   return `${month}. ${day}(${weekday}) ${hours}:${minutes}`;
  // };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm("정말 이 경매를 삭제하시겠습니까?")) return;

    try {
      await deleteAuction(id);
      alert("삭제되었습니다.");
      navigate("/auction");
    } catch (err) {
      console.error("삭제 실패", err);
      alert("삭제에 실패했습니다.");
    }
  };

  const handleToggleLike = async () => {
    if (!id || !auctionDetail) return;

    try {
      if (auctionDetail.isLiked) {
        await deleteAuctionLike(id);
      } else {
        await postAuctionLike(id);
      }
      setAuctionDetail((prev) =>
        prev ? { ...prev, isLiked: !prev.isLiked } : null,
      );
    } catch (err) {
      console.error("찜하기 토글 실패", err);
    }
  };

  return (
    <>
      <main className="flex flex-col pb-24 items-center">
        {/* 이미지 배너 */}
        <div className="w-full lg:gap-8 lg:flex lg:max-w-250">
          <div className="lg:flex-3/5">
            <section className="w-full">
              <ImageCarousel
                media={auctionDetail.media}
                auctionStatus={auctionDetail.auctionStatus}
              />
            </section>

            {/* 상세 정보 */}
            <section>
              <div className="px-6 py-3 border border-transparent border-b-grayscale-border lg:flex-1/2">
                <header className="flex justify-between text-left">
                  <div className="flex-1">
                    <p className="font-light text-sm text-grayscale-default">
                      {auctionDetail.category?.name || "카테고리"} &gt;
                    </p>
                    <h1 className="text-xl font-bold truncate">
                      {auctionDetail.title}
                    </h1>

                    {/* 카운트 정보 */}
                    <div className="flex gap-3 mt-2 text-xs text-grayscale-default">
                      <span>조회 {auctionDetail.viewCount}</span>
                      <span>찜 {auctionDetail.likeCount}</span>
                      <span>알림 {auctionDetail.reminderCount}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center">
                    {auctionDetail.isOwner && (
                      <div className="hidden whitespace-nowrap lg:flex gap-2">
                        <Button
                          onClick={() =>
                            navigate(`/auction/edit/${id}`, {
                              state: { detail: auctionDetail },
                            })
                          }
                          variant="default"
                          size="sm"
                        >
                          수정
                        </Button>
                        <Button
                          onClick={handleDelete}
                          variant="primary"
                          size="sm"
                        >
                          삭제
                        </Button>
                      </div>
                    )}
                    <LikeButton
                      active={auctionDetail.isLiked}
                      onToggle={handleToggleLike}
                    />
                  </div>
                </header>
              </div>

              {/* 판매자 정보 */}
              <div className="px-6 py-4 flex items-center justify-between border-b border-grayscale-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-grayscale-light">
                    <img
                      src={
                        auctionDetail.seller.profileImageUrl
                          ? auctionDetail.seller.profileImageUrl.startsWith(
                              "http",
                            )
                            ? auctionDetail.seller.profileImageUrl
                            : `https://${auctionDetail.seller.profileImageUrl}`
                          : "/icons/user/defaultProfile.svg"
                      }
                      alt="seller"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-grayscale-dark">
                      {auctionDetail.seller.nickname}
                    </p>
                    <p className="text-xs text-grayscale-default">판매자</p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-5">
                <div className="min-h-40 whitespace-pre-wrap text-left text-grayscale-dark">
                  {auctionDetail.description}
                </div>
              </div>
            </section>
          </div>
          <section className="hidden flex-2/5 lg:flex lg:flex-col lg:gap-4 lg:pr-10 lg:sticky lg:top-30 lg:self-start h-fit">
            <div className="lg:h-120">
              <ChatContainer
                connected={connected}
                messages={messages}
                sendMessage={sendMessage}
                fetchNextPage={fetchNextPage}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                auctionStatus={auctionDetail.auctionStatus}
              />
            </div>
            {/* 데스크탑 액션 바 */}
            {(auctionDetail.auctionStatus === "OPENED" ||
              auctionDetail.auctionStatus === "PROGRESS") && (
              <div className="flex items-center gap-1">
                <Button
                  onClick={handleBidClick}
                  className="flex-1 h-14 text-xl font-bold"
                  disabled={auctionDetail.auctionStatus === "OPENED"}
                >
                  입찰하기
                </Button>
                <LinkButton imgSize="size-9" />
                <LikeButton
                  active={auctionDetail.isLiked}
                  onToggle={handleToggleLike}
                  size={48}
                />
              </div>
            )}
          </section>
        </div>
        {auctionDetail.auctionStatus === "READY" && (
          <div className="fixed inset-x-0 bottom-0 p-3 z-10 bg-white border border-transparent border-t-grayscale-border lg:hidden">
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
                  <LinkButton
                    title={shareData.title}
                    text={shareData.text}
                  />
                  <Button
                    onClick={() => {
                      setIsAlarm(!isAlarm);
                    }}
                    variant={isAlarm ? "primary" : "default"}
                  >
                    {/** 알림 신청 완료하면 primary로 */}
                    알림 신청
                  </Button>
                  <Button
                    onClick={() => {
                      setChatOpened(true);
                    }}
                    variant="default"
                    disabled={true}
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
          <div className="fixed inset-x-0 bottom-0 p-3 z-10 bg-white border border-transparent border-t-grayscale-border lg:hidden">
            <div className=" flex w-full gap-2">
              <button onClick={handleLinkButton} className="shrink-0">
                <img src="/icons/common/linkIcon.svg" alt="share link" />
              </button>
              <Button onClick={handleBidClick}>입찰하기</Button>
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
            className="fixed inset-0 bg-black/40 z-40"
            onClick={() => setBidOn(false)}
          />

          {/* 바텀시트 */}
          <BidBottomSheet
            auctionDetail={auctionDetail}
            onClose={() => setBidOn(false)}
          />
        </>
      )}
      {chatOpened && (
        <>
          {/* 배경 오버레이 */}
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setChatOpened(false)}
          />

          {/* 바텀시트 */}
          <BottomSheet>
            <BottomSheet.Header>Title</BottomSheet.Header>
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
              <ChatInput sendMessage={sendMessage} />
            </BottomSheet.Footer>
          </BottomSheet>
        </>
      )}
    </>
  );
};

export default AuctionDetailPage;
