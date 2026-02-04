import { useNavigate } from "react-router-dom";
import { type AuctionStatus } from "../auction/AuctionItemCard";
import { normalizeUrl } from "../../utils/urlUtils";

export type AuctionItem = {
  id: string | number;
  img: string;
  title: string;
  status: AuctionStatus;
};

type Props = {
  title: string;
  items: AuctionItem[];
  columns?: 2 | 3 | 4 | 5;
  onItemClick?: (item: AuctionItem) => void;
};

const AuctionGrid = ({ title, items, columns = 4, onItemClick }: Props) => {
  const navigate = useNavigate();

  const gridCols =
    columns === 2
      ? "grid-cols-2"
      : columns === 3
        ? "grid-cols-3"
        : columns === 5
          ? "grid-cols-5"
          : "grid-cols-4";

  const handleItemClick = (item: AuctionItem) => {
    if (onItemClick) {
      onItemClick(item);
    } else {
      navigate(`/auction/detail/${item.id}`);
    }
  };

  return (
    <section>
      <h3 className="mb-4 font-extrabold">{title}</h3>

      {items.length === 0 ? (
        <div className="py-12 text-center text-grayscale-default">
          해당 유저가 올린 경매가 없습니다!
        </div>
      ) : (
        <div className={`grid ${gridCols} gap-1.5`}>
          {items.map((item) => {
            const status = String(item.status).toUpperCase();
            const isReady = status === "READY";
            const isOpened = status === "OPENED";
            const isProgress = status === "PROGRESS";
            const isSold = status === "SOLD";
            const isExpired = status === "EXPIRED";
            const isCanceled = status === "CANCELED";
            const isEnded = isSold || isExpired || isCanceled;

            let badge: { text: string; cls: string } | null = null;

            if (isProgress)
              badge = { text: "경매중", cls: "bg-alert-success text-white" };
            else if (isOpened)
              badge = { text: "경매 임박", cls: "bg-alert-error text-white" };
            else if (isReady)
              badge = { text: "경매 예정", cls: "bg-primary-accent text-white" };

            return (
              <div
                key={item.id}
                className="relative aspect-square overflow-hidden bg-grayscale-light/30 cursor-pointer group"
                onClick={() => handleItemClick(item)}
              >
                <img
                  src={normalizeUrl(item.img)}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  draggable={false}
                />
                {isEnded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="rounded-full bg-grayscale-strong/80 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                      {isSold ? "낙찰 완료" : isCanceled ? "취소됨" : "유찰"}
                    </span>
                  </div>
                )}

                {badge && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold shadow-md ${badge.cls}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AuctionGrid;
