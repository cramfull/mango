import { useEffect, useMemo, useState } from "react";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import type { AuctionItem } from "../../components/auction/AuctionItemCard";
import gethAuctionList from "../../service/auction/auctions/fetchAuctionList";

type TabKey = "READY" | "OPENED" | "PROGRESS";

const TABS: { key: TabKey; label: string }[] = [
  { key: "READY", label: "경매 예정" },
  { key: "OPENED", label: "경매 임박" },
  { key: "PROGRESS", label: "경매 중" },
];

// 임박 기준
const SOON_MINUTES = 10;

const minutesDiff = (iso: string) => {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.floor(ms / 60000);
};

const formatSoonText = (iso: string) => {
  const m = minutesDiff(iso);
  if (m <= 0) return "곧 시작";
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h <= 0) return `임박 · ${mm}분`;
  return `임박 · ${h}시간 ${mm}분`;
};

const formatScheduledText = (iso: string) => {
  const d = new Date(iso);
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `오늘 ${hh}:${mm}`; // 필요하면 너 스타일로 바꿔
};

// 더미 데이터 (나중에 API로 교체)
const MOCK = Array.from({ length: 12 }).map(
  (_, i): AuctionItem & { startAt: string } => {
    const isLive = i % 3 === 2; // 일부는 live
    const offsetMin = isLive ? -(i * 10) : 60 * 3 + i * 10; // scheduled 시작시간

    const startAt = new Date(Date.now() + offsetMin * 60000).toISOString();

    return {
      id: String(1000 + i),
      title: "Vintage Submariner 1998 – Mint Condition",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 5000000,
      currentPrice: isLive ? 5200000 - i * 100000 : undefined,
      status: isLive ? "PROGRESS" : "READY",
      startAt,
    };
  },
);

export default function AuctionListPage() {
  const [tab, setTab] = useState<TabKey>("READY");

  const list = useMemo(() => {
    const all = MOCK;

    if (tab === "PROGRESS") {
      return all.filter((a) => a.status === "PROGRESS");
    }

    if (tab === "OPENED") {
      return all
        .filter((a) => a.status === "OPENED")
        .filter((a) => {
          const m = minutesDiff(a.startAt);
          return m > 0 && m <= SOON_MINUTES;
        })
        .map((a) => ({
          ...a,
          timeText: formatSoonText(a.startAt),
        }));
    }

    // scheduled
    return all
      .filter((a) => a.status === "READY")
      .map((a) => ({
        ...a,
        timeText: formatScheduledText(a.startAt),
      }));
  }, [tab]);

  const handleList = async () => {
    try {
      const response = await gethAuctionList({});
      console.log(response);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    handleList();
  }, []);

  return (
    <>
      {/* 탭은 전체 폭 기준 */}
      <div className="w-full">
        <div className="mx-auto max-w-5xl px-4 md:px-12 lg:px-24">
          <div className="mt-4 flex items-center gap-3">
            {TABS.map((t) => {
              const active = t.key === tab;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={[
                    "h-8 rounded-full px-5 text-sm font-semibold transition",
                    active
                      ? "bg-yellow-300 text-black"
                      : "bg-white text-black border border-gray-200 hover:bg-gray-50",
                  ].join(" ")}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 리스트 영역만 max-width */}
      <main className="mx-auto max-w-5xl px-4 md:px-12 lg:px-24">
        <section className="mt-8 min-h-360px">
          {list.length === 0 ? (
            <div className="py-24 text-center text-gray-400">
              해당 상태의 경매가 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {list.map((item) => (
                <AuctionItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
