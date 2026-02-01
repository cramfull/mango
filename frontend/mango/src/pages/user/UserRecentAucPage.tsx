import { useEffect, useState } from "react";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import { getAuctionHistoryList } from "../../service/auction/auctions/fetchAuctionHistory";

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
  const [list, setList] = useState<ContentType[]>([]);
  const [loading, setLoading] = useState(true);
  const isApp = useIsApp(768);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const data = await getAuctionHistoryList(undefined, 100);
        if (data && data.contents) {
          setList(data.contents.map(applyOpenedRule));
        }
      } catch (error) {
        console.error("Failed to fetch auction history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          최근 본 경매
        </h1>
      )}

      {loading ? (
        <div className="py-24 text-center text-gray-400">Loading...</div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          최근 본 경매가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col rounded-lg border border-grayscale-light bg-white overflow-hidden">
          {list.map((item) => (
            <div
              key={item.id}
              className="border-b border-grayscale-light last:border-b-0"
            >
              <AuctionItemCard item={item} variant="list" hideStatus hideLike />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
