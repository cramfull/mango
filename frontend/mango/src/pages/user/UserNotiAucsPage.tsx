import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useIsApp from "./UserPageApp";
import AuctionItemCard, {
  type AuctionItem,
} from "../../components/auction/AuctionItemCard";
import Button from "../../components/buttons/Button";

/* =========================
   더미 데이터 (알림 신청한 경매)
   ========================= */
const MOCK: AuctionItem[] = Array.from({ length: 12 }).map((_, i) => {
  const startAt = new Date(Date.now() + (i * 12 + 10) * 60000).toISOString();
  const mod = i % 6;

  if (mod === 3) {
    return {
      id: String(i + 1),
      title: "Already Sold Item (excluded)",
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
      title: "Expired Item (excluded)",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 2_800_000,
      status: "EXPIRED",
      startAt,
      endAt: new Date(Date.now() - 60 * 60000).toISOString(),
      liked: true,
    };
  }

  if (mod === 2) {
    return {
      id: String(i + 1),
      title: "Progress Auction (excluded)",
      img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
      startPrice: 5_000_000,
      currentPrice: 5_300_000,
      status: "PROGRESS",
      startAt,
      endAt: new Date(Date.now() + 30 * 60000).toISOString(),
      liked: true,
    };
  }

  return {
    id: String(i + 1),
    title: "Alarm Set Auction (READY)",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
    startPrice: 1_200_000,
    status: "READY",
    startAt,
    liked: true,
  };
});

export default function UserNotiAucPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();

  const list = useMemo(() => MOCK.filter((it) => it.status === "READY"), []);

  const onCancelAlarm = (item: AuctionItem) => {
    // TODO: API 연동 시 알림 해제 호출 + 목록에서 제거
    console.log("cancel alarm", item.id);
  };

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          알림 신청한 경매
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          알림 신청한 경매가 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-warm/40 overflow-hidden">
          {list.map((item, idx) => (
            <div
              key={item.id}
              className={[
                "border-b border-grayscale-warm/40",
                idx === list.length - 1 ? "border-b-0" : "",
              ].join(" ")}
            >
              <AuctionItemCard
                item={item}
                variant="list"
                hideStatus
                onClick={() => navigate(`/auction/${item.id}`)}
              />

              <div className="px-6 pb-5 md:px-8">
                <div className="flex items-center">
                  <div className="text-xs text-gray-500">
                    경매 시작 10분 전 알림
                  </div>

                  <div className="ml-auto">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => onCancelAlarm(item)}
                    >
                      알림 해제
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
