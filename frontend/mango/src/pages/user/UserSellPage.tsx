import { useState } from "react";
// import AuctionItemCard, {
//   type AuctionStatus,
// } from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";

// const OPENED_MINUTES = 10;

// const minutesDiff = (iso?: string) => {
//   if (!iso) return Infinity;
//   const ms = new Date(iso).getTime() - Date.now();
//   return Math.floor(ms / 60000);
// };

// const applyOpenedRule = (item: AuctionItem): AuctionItem => {
//   if (item.status === "READY" && item.startAt) {
//     const m = minutesDiff(item.startAt);
//     if (m > 0 && m <= OPENED_MINUTES) {
//       return { ...item, status: "OPENED" as AuctionStatus };
//     }
//   }
//   return item;
// };

/* =========================
   MOCK
   ========================= */
// const MOCK_SELLING: AuctionItem[] = Array.from({ length: 14 }).map((_, i) => {
//   const startAt = new Date(Date.now() + (i * 15 + 20) * 60000).toISOString();
//   const mod = i % 5;

//   if (mod === 2) {
//     return {
//       id: String(i + 1),
//       title: "Vintage Submariner 1998 – Mint Condition",
//       img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
//       startPrice: 5_000_000,
//       currentPrice: 5_300_000,
//       status: "PROGRESS",
//       startAt,
//       endAt: new Date(Date.now() + 30 * 60000).toISOString(),
//       liked: false,
//     };
//   }

//   if (mod === 3) {
//     return {
//       id: String(i + 1),
//       title: "Rolex Datejust 36 – Silver Dial",
//       img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
//       startPrice: 3_000_000,
//       status: "SOLD",
//       startAt,
//       endAt: new Date(Date.now() - 40 * 60000).toISOString(),
//       liked: false,
//     };
//   }

//   if (mod === 4) {
//     return {
//       id: String(i + 1),
//       title: "Omega Seamaster – Full Set",
//       img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
//       startPrice: 2_800_000,
//       status: "EXPIRED",
//       startAt,
//       endAt: new Date(Date.now() - 60 * 60000).toISOString(),
//       liked: false,
//     };
//   }

//   return {
//     id: String(i + 1),
//     title: "Vintage Submariner 1998 – Mint Condition",
//     img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
//     startPrice: 5_000_000,
//     status: "READY",
//     startAt,
//     liked: false,
//   };
// });

type SellingTab = "BEFORE" | "AFTER";
// const BEFORE_SET: AuctionStatus[] = ["READY", "OPENED", "PROGRESS"];
// const AFTER_SET: AuctionStatus[] = ["SOLD", "EXPIRED"];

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
            "px-4 py-2 text-sm font-semibold rounded-md transition",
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
            "px-4 py-2 text-sm font-semibold rounded-md transition",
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

/* 카드 밑에 붙는 “배송 상태 줄” (AuctionItemCard 수정 없음) */
// function DeliveryRow({
//   // item,
//   deliveryDone,
//   onConfirmDelivered,
// }: {
//   deliveryDone: boolean;
//   onConfirmDelivered: () => void;
// }) {
//   // SOLD에만 보여줄 거라서 여기선 그냥 UI만
//   return (
//     <div className="px-4 py-3 border-t border-grayscale-light bg-gray-50 flex items-center justify-between">
//       <div className="text-sm">
//         {deliveryDone ? (
//           <span className="font-semibold text-black">배송완료</span>
//         ) : (
//           <span className="text-gray-600">
//             배송완료 확인 대기 (구매자 확인 필요)
//           </span>
//         )}
//       </div>

//       {deliveryDone ? (
//         <span className="text-xs px-2 py-1 rounded-md bg-black text-white">
//           확인됨
//         </span>
//       ) : (
//         <button
//           type="button"
//           onClick={onConfirmDelivered}
//           className="text-sm font-semibold px-3 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition"
//         >
//           배송완료 처리
//         </button>
//       )}
//     </div>
//   );
// }

export default function SellingHistoryPage() {
  const isApp = useIsApp(768);
  const [tab, setTab] = useState<SellingTab>("BEFORE");
  // const [deliveredMap, setDeliveredMap] = useState<Record<string, boolean>>({});

  // const listAll = useMemo(() => MOCK_SELLING.map(applyOpenedRule), []);
  // const filtered = useMemo(() => {
  //   const allow = tab === "BEFORE" ? BEFORE_SET : AFTER_SET;
  //   return listAll.filter((it) => allow.includes(it.status));
  // }, [listAll, tab]);

  // const emptyText = "판매내역이 없습니다.";

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          나의 판매내역
        </h1>
      )}

      <div className="mb-4">
        <SegmentedTab value={tab} onChange={setTab} />
      </div>

      {/* {filtered.length === 0 ? (
        <div className="py-24 text-center text-gray-400">{emptyText}</div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {filtered.map((item) => {
            const showDeliveryUI = tab === "AFTER" && item.status === "SOLD";
            const deliveryDone = Boolean(deliveredMap[item.id]);

            return (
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

                {showDeliveryUI && (
                  <DeliveryRow
                    item={item}
                    deliveryDone={deliveryDone}
                    onConfirmDelivered={() => {
                      // 실제로는 구매자 확인 API 결과를 받아서 업데이트 되는 구조겠지만,
                      // 일단 데모로 토글만!
                      setDeliveredMap((prev) => ({ ...prev, [item.id]: true }));
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      )} */}
    </div>
  );
}
