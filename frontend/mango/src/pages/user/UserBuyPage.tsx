import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import useIsApp from "./UserPageApp";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import { getMyBids } from "../../service/core/bid/fetchMyBids";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import type { AuctionSimpleResponseDto } from "../../type/bid/bidType";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

export default function UserBuyPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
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
      if (!lastPage.cursor.hasNext) return undefined;
      const lastItem = lastPage.contents[lastPage.contents.length - 1];
      return lastItem?.bid?.id ?? undefined;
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
    return data?.pages.flatMap((page) => page.contents ?? []) || [];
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

const handleToggleLike = async (item: ContentType) => {
  try {
    if (item.isLiked) {
      await deleteAuctionLike(item.id);
    } else {
      await postAuctionLike(item.id);
    }
    queryClient.invalidateQueries({ queryKey: ["myBids"] });
  } catch (e) {
    console.error(e);
  }
};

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
          {bidList.map((auction: AuctionSimpleResponseDto) => (
            <div
              key={auction.id} 
              className="border-b border-grayscale-light last:border-b-0"
            >
              {/* 메인 경매 정보 카드 */}
              <AuctionItemCard
                // 클릭 시 입찰 상세 페이지로 이동
                onClick={() => {
                  if (auction.bid?.id) {
                    navigate(`/bid/detail/${auction.bid.id}`, {
                      state: { escrowStatus: auction.bid.escrowStatus }
                    });
                  }
                }}
                // AuctionSimpleResponseDto를 ContentType으로 변환 (기존 로직 유지)
                item={auction as unknown as ContentType}
                onToggleLike={handleToggleLike}
                variant="list"
                hideStatus={false}
              />

              {/* 하단 내 입찰 정보) */}
              <div className="px-4 py-3 bg-gray-50 flex items-center justify-between text-sm border-t border-grayscale-light/50">
                <div className="flex flex-col items-start gap-1">
                  <span className="text-grayscale-default">내 낙찰가</span>
                  
                  {/* auction.bid가 없을 경우를 대비해 0원 처리 */}
                  <span className="font-bold text-black text-base">
                    {auction.bid?.price?.toLocaleString() ?? "0"}원
                  </span>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="text-grayscale-default text-xs">상태</span>
                  
                  {/* auction.bid가 없을 경우를 대비해 ?? "" 처리하여 getEscrowLabel 에러 방지 */}
                  <span
                    className={`font-bold ${
                      auction.bid?.escrowStatus === "HOLD"
                        ? "text-primary-accent"
                        : "text-grayscale-dark"
                    }`}
                  >
                    {getEscrowLabel(auction.bid?.escrowStatus ?? "")}
                  </span>
                </div>
              </div>
            </div>
          ))}
          
          {/* Sentinel for infinite scroll */}
          {hasNextPage && (
            <div ref={observerRef} className="h-10 flex items-center justify-center">
              {isFetchingNextPage && (
                <span className="text-gray-400 text-sm">더 불러오는 중...</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
