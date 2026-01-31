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
        <div className="lg:flex lg:max-w-300">
          <div className="lg:flex-3/5">
            <section className="w-full">
              <ImageCarousel
                media={auctionDetail.media}
                // images={images}
                auctionStatus={auctionDetail.auctionStatus}
              />
            </section>

            {/* 상세 정보 */}
            <section>
              <div className="px-6 py-3 border border-transparent border-b-grayscale-border lg:flex-1/2">
                <header className="flex justify-between text-left">
                  <div>
                    <p className="font-light text-sm text-grayscale-default">
                      카테고리 &gt;
                    </p>
                    <h1 className="text-xl font-bold">{auctionDetail.title}</h1>
                  </div>

                  <div className="flex gap-2 items-center">
                    {auctionDetail.isOwner && (
                      <div className="hidden whitespace-nowrap lg:flex gap-2">
                        <Button
                          onClick={() => navigate(`/auction/edit/${id}`)}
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
                      disabled={auctionDetail.isOwner}
                    />
                  </div>
                </header>
              </div>
              <div className="px-6 py-3">
                <div>{auctionDetail.description}</div>
              </div>
            </section>
          </div>
          <section className="hidden flex-2/5 lg:block">
            <ChatContainer
              connected={connected}
              messages={messages}
              sendMessage={sendMessage}
              fetchNextPage={fetchNextPage}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              auctionStatus={auctionDetail.auctionStatus}
            />
          </section>
        </div>
        {auctionDetail.auctionStatus === "READY" && (
          <div className="fixed inset-x-0 bottom-0 p-3 z-10 bg-white border border-transparent border-t-grayscale-border lg:hidden">
            <div className=" flex w-full gap-2">
              {auctionDetail.isOwner ? (
                <>
                  <Button
                    onClick={() => navigate(`/auction/edit/${id}`)}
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
                  <button onClick={handleLinkButton} className="shrink-0">
                    <img src="/icons/common/linkIcon.svg" alt="share link" />
                  </button>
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
        {auctionDetail.auctionStatus === "OPENED" && (
          <div className="fixed inset-x-0 bottom-0 p-3 z-10 bg-white border border-transparent border-t-grayscale-border lg:hidden">
            <div className=" flex w-full gap-2">
              <button onClick={handleLinkButton} className="shrink-0">
                <img src="/icons/common/linkIcon.svg" alt="share link" />
              </button>
              <Button
                onClick={() => {
                  setBidOn(true);
                }}
              >
                입찰하기
              </Button>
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
            className="fixed inset-0 bg-black/40"
            onClick={() => setBidOn(false)}
          />

          {/* 바텀시트 */}
          <BidBottomSheet />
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
