import { useMemo } from "react";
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

/* =========================
   더미 데이터
   ========================= */
const MOCK: AuctionItem[] = Array.from({ length: 12 }).map((_, i) => {
  const startAt = new Date(Date.now() + (i * 15 + 20) * 60000).toISOString();
  const mod = i % 5;

  if (mod === 2) {
    return {
      id: String(i + 1),
      title: "Vintage Submariner 1998 – Mint Condition",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 5_000_000,
      currentPrice: 5_300_000,
      status: "PROGRESS",
      startAt,
      endAt: new Date(Date.now() + 30 * 60000).toISOString(),
      liked: true,
    };
  }

  if (mod === 3) {
    return {
      id: String(i + 1),
      title: "Rolex Datejust 36 – Silver Dial",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 3_000_000,
      status: "SOLD",
      startAt,
      endAt: new Date(Date.now() - 40 * 60000).toISOString(),
      liked: true,
    };
  }

  if (mod === 4) {
    return {
      id: String(i + 1),
      title: "Omega Seamaster – Full Set",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 2_800_000,
      status: "EXPIRED",
      startAt,
      endAt: new Date(Date.now() - 60 * 60000).toISOString(),
      liked: true,
    };
  }

  return {
    id: String(i + 1),
    title: "Vintage Submariner 1998 – Mint Condition",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
    startPrice: 5_000_000,
    status: "READY",
    startAt,
    liked: true,
  };
});

/* =========================
   Page
   ========================= */
export default function LikedAuctionPage() {
  const list = useMemo(() => MOCK.map(applyOpenedRule), []);
  const isApp = useIsApp(768);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          내 관심경매 목록
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          관심 경매가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col rounded-lg border border-grayscale-light bg-white overflow-hidden">
          {list.map((item) => (
            <div
              key={item.id}
              className="border-b border-grayscale-light last:border-b-0"
            >
              <AuctionItemCard
                item={item}
                variant="list"
                onToggleLike={(it: AuctionItem) => {
                  console.log("toggle like", it.id);
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
