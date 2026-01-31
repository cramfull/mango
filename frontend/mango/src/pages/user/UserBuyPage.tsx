import { useMemo } from "react";
// import { useNavigate } from "react-router-dom";
// import AuctionItemCard from "../../components/auction/AuctionItemCard";
import useIsApp from "./UserPageApp";
// import type { ContentType } from "../../type/auction/auctions/auctionListType";

/* =========================
   더미 데이터 (구매한 것만)
   ========================= */

export interface BuyContentMock {
  auctionId: number;
  title: string;
  currentPrice: number;
  imageUrl: string;
  status: string;
  endTime: string;
  categoryName: string;
  sellerNickname: string;
  bidCount: number;
}

const MOCK_BUYS: BuyContentMock[] = Array.from({ length: 10 }).map((_, i) => ({
  auctionId: i + 1,
  title: `구매한 경매 물품 ${i + 1}`,
  currentPrice: 50000 + i * 10000,
  imageUrl: `https://picsum.photos/seed/${i + 10}/200/200`,
  status: "COMPLETED",
  endTime: "2024-05-01T10:00:00",
  categoryName: "카테고리",
  sellerNickname: `판매자${i + 1}`,
  bidCount: Math.floor(Math.random() * 10) + 1,
}));

// function BuyActionRow({
//   onGoDetail,
//   hint,
// }: {
//   onGoDetail: () => void;
//   hint?: string;
// }) {
//   return (
//     <div className="px-4 py-3 border-t border-grayscale-light bg-gray-50 flex items-center justify-between">
//       <div className="text-sm text-gray-600">
//         {hint ?? "배송/구매확정은 경매 상세에서 진행할 수 있어요."}
//       </div>

//       <button
//         type="button"
//         onClick={onGoDetail}
//         className="text-sm font-semibold px-3 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-100 transition"
//       >
//         경매 상세
//       </button>
//     </div>
//   );
// }

export default function UserBuyPage() {
  const isApp = useIsApp(768);
  // const navigate = useNavigate();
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
          {/* {list.map((item) => (
            <div
              // key={item.id}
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
          ))} */}
        </div>
      )}
    </div>
  );
}
