import { useMemo } from "react";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import { getAuctionHistoryList } from "../../service/auction/auctions/fetchAuctionHistory";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import type { AuctionHistoryRes } from "../../service/auction/auctions/fetchAuctionHistory";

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

export default function UserRecentAucPage() {
  const isApp = useIsApp(768);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["auctionHistory"],
    queryFn: () => getAuctionHistoryList(undefined, 100),
  });

  const handleToggleLike = async (item: ContentType) => {
    // 낙관적 업데이트
    queryClient.setQueryData<AuctionHistoryRes>(["auctionHistory"], (old) => {
      if (!old) return old;
      return {
        ...old,
        contents: old.contents.map((c) =>
          c.id === item.id
            ? {
                ...c,
                isLiked: !c.isLiked,
                likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1,
              }
            : c,
        ),
      };
    });

    try {
      if (item.isLiked) {
        await deleteAuctionLike(item.id);
      } else {
        await postAuctionLike(item.id);
      }
    } catch (error) {
      console.error(error);
      queryClient.invalidateQueries({ queryKey: ["auctionHistory"] });
    }
  };

  const list = useMemo(() => {
    return (data?.contents || []).map(applyOpenedRule);
  }, [data]);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          최근 본 경매
        </h1>
      )}

      {isLoading ? (
        <div className="py-24 text-center text-gray-400">Loading...</div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          최근 본 경매가 없습니다.
        </div>
      ) : (
        <div className="md:px-4 lg:px-0">
          <div className="flex flex-col rounded-lg border border-grayscale-light bg-white overflow-hidden">
            {list.map((item) => (
              <div
                key={item.id}
                className="border-b border-grayscale-light last:border-b-0"
              >
                <AuctionItemCard
                  item={item}
                  variant="list"
                  hideStatus
                  onToggleLike={() => handleToggleLike(item)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
