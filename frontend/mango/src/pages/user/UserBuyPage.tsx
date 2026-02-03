import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import useIsApp from "./UserPageApp";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import { getMyBids } from "../../service/core/bid/fetchMyBids";
import type { BidItem } from "../../type/bid/bidType";
import type { ContentType } from "../../type/auction/auctions/auctionListType";

export default function UserBuyPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const observerRef = useRef<HTMLDivElement>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["myBids"],
    queryFn: ({ pageParam }) => getMyBids({ cursorId: pageParam, size: 20 }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
      // API spec: cursor.nextCursorId, cursor.hasNext
      if (lastPage.cursor.hasNext) {
        return lastPage.cursor.nextCursorId ?? undefined; // null check
      }
      return undefined;
    },
  });

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const bidList = useMemo(() => {
    return data?.pages.flatMap((page) => page.contents) || [];
  }, [data]);

  // Status mapping helper
  const getEscrowLabel = (status: string) => {
  switch(status) {
      case "HOLD": return "거래 대기"; // 결제 완료, 구매확정 전
      case "SETTLED": return "구매 확정";
      case "REFUNDED": return "환불";
      default: return status;
  }
}

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          내 구매내역
        </h1>
      )}

      {isLoading ? (
        <div className="py-24 text-center text-gray-400">불러오는 중...</div>
      ) : bidList.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          구매 내역이 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {bidList.map((bid: BidItem) => (
            <div
              key={bid.id}
              className="border-b border-grayscale-light last:border-b-0"
            >
              {/* Reuse AuctionItemCard for the main details */}
              <AuctionItemCard
                // When clicking card, go to detail
                onClick={() => navigate(`/bid/detail/${bid.id}`, { state: { escrowStatus: bid.escrowStatus } })}
                item={bid.auctionSimpleResponseDto as unknown as ContentType}
                variant="list"
                hideStatus={false}
                // When clicking card, go to detail
                // AuctionItemCard internally uses navigate, or we can wrap/override if needed?
                // AuctionItemCard has onClick={() => navigate...} hardcoded for internal div.
                // It doesn't accept onClick prop for list variant easily? 
                // Wait, checked AuctionItemCard code:
                // It accepts `onToggleLike`, `onSetAlarm` etc.
                // It has `onClick={() => navigate(...)` hardcoded.
                // So clicking it goes to auction detail. Good.
              />

              {/* Extra Info Row: My Bid Price & Escrow Status */}
              <div className="px-4 py-3 bg-gray-50 flex items-center justify-between text-sm border-t border-grayscale-light/50">
                  <div className="flex flex-col items-start gap-1">
                      <span className="text-grayscale-default">내 입찰가/낙찰가</span>
                      <span className="font-bold text-black text-base">{bid.price.toLocaleString()}원</span>
                  </div>
                  
                  <div className="flex flex-col items-end gap-1">
                      <span className="text-grayscale-default text-xs">상태</span>
                      <span className={`font-bold ${bid.escrowStatus === 'CONFIRM' ? 'text-primary-accent' : 'text-grayscale-dark'}`}>
                          {getEscrowLabel(bid.escrowStatus)}
                      </span>
                  </div>
              </div>
            </div>
          ))}
          
          {/* Sentinel for infinite scroll */}
          <div ref={observerRef} className="h-10 flex items-center justify-center">
             {isFetchingNextPage && <span className="text-gray-400 text-sm">더 불러오는 중...</span>}
          </div>
        </div>
      )}
    </div>
  );
}
