import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AuctionItemCard, {
  type AuctionItem,
} from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";

/* =========================
   더미 데이터 (구매한 것만)
   ========================= */
const MOCK_BUYS: AuctionItem[] = Array.from({ length: 10 }).map((_, i) => ({
  id: String(i + 1),
  title: "Rolex Datejust 36 – Silver Dial",
  img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
  startPrice: 3_000_000,
  currentPrice: 3_450_000,
  //AuctionItemCard 타입 때문에 임시로 넣어둔 값
  status: "SOLD",
  startAt: new Date(Date.now() - 5 * 24 * 60 * 60000).toISOString(),
  endAt: new Date(Date.now() - (i + 1) * 60 * 60000).toISOString(),
  liked: false,
}));
function BuyActionRow({
  onGoDetail,
  hint,
}: {
  onGoDetail: () => void;
  hint?: string;
}) {
  return (
    <div className="px-4 py-3 border-t border-grayscale-light bg-gray-50 flex items-center justify-between">
      <div className="text-sm text-gray-600">
        {hint ?? "배송/구매확정은 경매 상세에서 진행할 수 있어요."}
      </div>

      <button
        type="button"
        onClick={onGoDetail}
        className="text-sm font-semibold px-3 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition"
      >
        경매 상세
      </button>
    </div>
  );
}

export default function UserBuyPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  //   const { userId } = useParams();

  const list = useMemo(() => MOCK_BUYS, []);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          내 구매내역
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          구매 내역이 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {list.map((item) => (
            <div
              key={item.id}
              className="border-b border-grayscale-light last:border-b-0"
            >
              <AuctionItemCard
                item={item}
                variant="list"
                hideStatus
                onClick={() => navigate(`/auction/${item.id}`)}
              />

              <BuyActionRow
                onGoDetail={() => navigate(`/auction/${item.id}`)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
