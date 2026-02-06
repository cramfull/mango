import { useEffect, useState } from "react";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";
import {
  getAuctionLikeList,
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import {
  deleteAuctionReminder,
  postAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
// import DefaultImage from "/icons/logo/orangeLogo.svg"; // Fallback image if needed
import type { ContentType } from "../../type/auction/auctions/auctionListType";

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

export default function LikedAuctionPage() {
  const isApp = useIsApp(768);
  const [list, setList] = useState<ContentType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLikes = async () => {
    try {
      setLoading(true);
      const data = await getAuctionLikeList({ size: 100 }); // Fetch sufficient items
      if (data && data.contents) {
        const mapped: ContentType[] = data.contents.map((c) => {
          return {
            ...c.auctionSimpleResponseDto,
            isLiked: true, // They are in the like list, so they must be liked
          };
        });
        setList(mapped.map(applyOpenedRule));
      }
    } catch (error) {
      console.error("Failed to fetch likes", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLikes();
  }, []);

  const handleToggleLike = async (item: ContentType) => {
    try {
      if (item.isLiked) {
        // Unlike
        await deleteAuctionLike(item.id);
        // Toggle UI state but keep in list
        setList((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, isLiked: false } : p)),
        );
      } else {
        // Relike (if user regrets before refresh)
        await postAuctionLike(item.id);
        setList((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, isLiked: true } : p)),
        );
      }
    } catch (error) {
      console.error("Toggle like failed", error);
    }
  };

  const handleToggleAlarm = async (item: ContentType) => {
    // 낙관적 업데이트
    setList((prev) =>
      prev.map((p) =>
        p.id === item.id 
          ? { 
              ...p, 
              isReminder: !p.isReminder,
              reminderCount: p.isReminder
                ? p.reminderCount - 1
                : p.reminderCount + 1,
            } 
          : p,
      ),
    );

    try {
      if (item.isReminder) {
        await deleteAuctionReminder(item.id);
      } else {
        await postAuctionReminder(item.id);
      }
    } catch (error) {
      console.error("Toggle alarm failed", error);
      // 실패 시 롤백
      setList((prev) =>
        prev.map((p) =>
          p.id === item.id 
            ? { 
                ...p, 
                isReminder: !p.isReminder,
                reminderCount: p.isReminder
                  ? p.reminderCount + 1
                  : p.reminderCount - 1,
              } 
            : p,
        ),
      );
    }
  };

  return (
    <div className="w-full overflow-x-hidden">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          내 관심경매 목록
        </h1>
      )}

      {loading ? (
        <div className="py-24 text-center text-gray-400">Loading...</div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          관심 경매가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col md:rounded-lg border border-grayscale-light bg-white overflow-hidden divide-y divide-grayscale-light">
          {list.map((item) => (
            <div
              key={item.id}
              className="min-w-0"
            >
              <AuctionItemCard
                item={item}
                variant="list"
                onToggleLike={handleToggleLike}
                onSetAlarm={handleToggleAlarm}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
