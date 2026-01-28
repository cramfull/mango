import { useParams } from "react-router-dom";
import ImageCarousel from "../../components/carousel/ImageCarousel";
import BuyImage from "../../assets/buy.svg";
import ByeImage from "../../assets/bye.svg";
import Button from "../../components/buttons/Button";
import BottomSheet from "../../components/bottomSheet/BottomSheet";
import { useEffect, useState } from "react";
import type { AuctionDetailType } from "../../type/auction/auctionDetailType";
import ChatContainer from "../../components/chat/ChatContainer";
import BidBottomSheet from "../../components/bottomSheet/BidBottomSheet";
import { getAuctionDetail } from "../../service/auction/auctionDetail/getAuctionDetail";
import ChatContent from "../../components/chat/ChatContent";
import ChatInput from "../../components/chat/ChatInput";
import { useChatRoom } from "../../hooks/useChatRoom";

const AuctionDetailPage = () => {
  const { id } = useParams();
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

  const images = [BuyImage, ByeImage, BuyImage, ByeImage];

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

  const handleBidClose = () => {
    setBidOn(false);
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

  return (
    <>
      <main className="flex flex-col pb-24 items-center">
        {/* 이미지 배너 */}
        <div className="lg:flex lg:max-w-300">
          <div className="lg:flex-3/5">
            <section className="w-full">
              <ImageCarousel
                images={images}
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

                  <button aria-label="찜하기">{/* 찜하기 아이콘 */}</button>
                </header>
              </div>
              <div className="px-6 py-3">
                <div>{auctionDetail.description}</div>
              </div>
            </section>
          </div>
          <section className="hidden flex-2/5 lg:block">
            <ChatContainer />
          </section>
        </div>
        {auctionDetail.auctionStatus === "ready" && (
          <div className="fixed inset-x-0 bottom-0 p-3 bg-white border border-transparent border-t-grayscale-border lg:hidden">
            <div className=" flex w-full gap-2">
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
            </div>
          </div>
        )}
        {auctionDetail.auctionStatus === "opened" && (
          <div className="fixed inset-x-0 bottom-0 p-3 bg-white border border-transparent border-t-grayscale-border lg:hidden">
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
          <BidBottomSheet onClose={() => handleBidClose} />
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
