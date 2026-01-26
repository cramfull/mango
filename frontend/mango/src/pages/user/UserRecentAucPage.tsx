import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AuctionItemCard, {
  type AuctionItem,
  type AuctionStatus,
} from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";

const OPENED_MINUTES = 10;

const minutesDiff = (iso?: string) => {
  if (!iso) return Infinity;
  const ms = new Date(iso).getTime() - Date.now();
  return Math.floor(ms / 60000);
};

const applyOpenedRule = (item: AuctionItem): AuctionItem => {
  if (item.status === "READY" && item.startAt) {
    const m = minutesDiff(item.startAt);
    if (m > 0 && m <= OPENED_MINUTES) {
      return { ...item, status: "OPENED" as AuctionStatus };
    }
  }
  return item;
};

// 더미
const MOCK: AuctionItem[] = Array.from({ length: 12 }).map((_, i) => {
  const startAt = new Date(Date.now() + (i * 15 + 20) * 60000).toISOString();
  return {
    id: String(i + 1),
    title: `최근 본 경매 ${i + 1}`,
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
    startPrice: 5_000_000,
    status: i % 3 === 0 ? "PROGRESS" : "READY",
    startAt,
  };
});

export default function UserRecentAucPage() {
  const list = useMemo(() => MOCK.map(applyOpenedRule), []);
  const isApp = useIsApp(768);
  const navigate = useNavigate();

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          최근 본 경매
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          최근 본 경매가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white overflow-hidden">
          {list.map((item) => (
            <div
              key={item.id}
              className="border-b border-grayscale-light last:border-b-0"
            >
              <AuctionItemCard
                item={item}
                variant="list"
                hideStatus
                hideLike
                onClick={() => navigate(`/auction/${item.id}`)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
