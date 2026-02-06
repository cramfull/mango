import { useState, useMemo, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getUserAuctionList } from "../../service/auction/user/fetchUserAuction";
import useIsApp from "./UserPageApp";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

type SellingTab = "BEFORE" | "AFTER";

const OPENED_MINUTES = 10;

const minutesDiff = (iso?: string) => {
  if (!iso) return Infinity;
  const ms = new Date(iso).getTime() - Date.now();
  return Math.floor(ms / 60000);
};

const applyOpenedRule = (item: ContentType): ContentType => {
  if (item.auctionStatus === "READY" && item.startAt) {
    const m = minutesDiff(item.startAt);
    if (m > 0 && m <= OPENED_MINUTES) {
      return { ...item, auctionStatus: "OPENED" };
    }
  }
  return item;
};

function SegmentedTab({
  value,
  onChange,
}: {
  value: SellingTab;
  onChange: (v: SellingTab) => void;
}) {
  return (
    <div className="w-full">
      <div className="inline-flex rounded-lg border border-grayscale-light bg-white p-1">
        <button
          type="button"
          onClick={() => onChange("BEFORE")}
          className={[
            "px-3 py-1.5 rounded-md text-sm font-semibold transition",
            value === "BEFORE"
              ? "bg-primary-accent text-white"
              : "text-gray-700 hover:bg-gray-50",
          ].join(" ")}
        >
          경매 전
        </button>
        <button
          type="button"
          onClick={() => onChange("AFTER")}
          className={[
            "px-3 py-1.5 rounded-md text-sm font-semibold transition",
            value === "AFTER"
              ? "bg-primary-accent text-white"
              : "text-gray-700 hover:bg-gray-50",
          ].join(" ")}
        >
          경매 후
        </button>
      </div>
    </div>
  );
}

const BEFORE_STATUS = ["READY", "OPENED", "PROGRESS"];
const AFTER_STATUS = ["SOLD", "EXPIRED"];

export default function SellingHistoryPage() {
  const isApp = useIsApp(768);
  const { userId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const observerRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<SellingTab>("BEFORE");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["userAuctions", userId],
    queryFn: ({ pageParam }) =>
      getUserAuctionList(userId!, pageParam, 20),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.cursor.hasNext ? lastPage.cursor.nextCursorId : undefined,
    enabled: !!userId,
  });

  // Infinite Scroll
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

  const list = useMemo(() => {
    const rawList = data?.pages.flatMap((page) => page.contents) || [];
    // Map UserAuctionItemType -> ContentType
    return rawList
      .map((item: any): ContentType => ({
        ...item,
      }))
      .filter((item) => {
        const status = item.auctionStatus.toUpperCase();
        if (tab === "BEFORE") return BEFORE_STATUS.includes(status);
        if (tab === "AFTER") return AFTER_STATUS.includes(status);
        return true;
      })
      .map(applyOpenedRule);
  }, [data, tab]);

  const handleToggleLike = async (item: ContentType) => {
    try {
      if (item.isLiked) {
        await deleteAuctionLike(item.id);
      } else {
        await postAuctionLike(item.id);
      }
      queryClient.invalidateQueries({ queryKey: ["userAuctions", userId] });
    } catch (e) {
      console.error(e);
    }
  };

  const emptyText = "판매내역이 없습니다.";

  return (
    <div className="w-full overflow-x-hidden">
      {isApp && (
        <div className="flex items-center gap-2 mb-4 px-4">
          <button onClick={() => navigate(`/user/${userId}`)} className="p-1 -ml-1">
            <span className="text-xl">←</span>
          </button>
          <h1 className="text-lg font-bold">나의 판매내역</h1>
        </div>
      )}
      
      {!isApp && (
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          나의 판매내역
        </h1>
      )}

      <div className="mb-6 px-4 md:px-0 text-left">
        <SegmentedTab value={tab} onChange={setTab} />
      </div>

      {isLoading ? (
        <div className="py-24 text-center text-gray-400">불러오는 중...</div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">{emptyText}</div>
      ) : (
        <>
          <div className="flex flex-col bg-white md:rounded-lg border border-grayscale-light overflow-hidden divide-y divide-grayscale-light">
            {list.map((item) => (
              <div
                key={item.id}
                className="min-w-0"
              >
                <AuctionItemCard 
                    item={item} 
                    onToggleLike={handleToggleLike}
                    variant="list" 
                    onClick={(clicked) => {
                        if (clicked.auctionStatus === "SOLD" && clicked.bid?.id) {
                            navigate(`/bid/detail/${clicked.bid.id}`, { 
                                state: { 
                                    escrowStatus: clicked.bid.escrowStatus,
                                    isSeller: true 
                                } 
                            });
                        } else {
                            navigate(`/auction/detail/${clicked.id}`);
                        }
                    }}
                />
              </div>
            ))}
          </div>

          {/* Sentinel */}
          <div ref={observerRef} className="h-10 flex items-center justify-center">
            {isFetchingNextPage && (
              <span className="text-gray-400 text-sm">더 불러오는 중...</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
