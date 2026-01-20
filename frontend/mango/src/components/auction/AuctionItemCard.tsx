export type AuctionItem = {
  id: string;
  title: string;
  img: string;
  startPrice?: number;
  currentPrice?: number;
  timeText: string;
  status: "scheduled" | "live";
};
type Props = {
  item: AuctionItem;
  onClick?: (item: AuctionItem) => void;
  onJoin?: (item: AuctionItem) => void;
};

export default function AuctionItemCard({ item, onClick, onJoin }: Props) {
  return (
    <div
      className="overflow-hidden rounded-md cursor-pointer"
      onClick={() => onClick?.(item)}
    >
      <div className="aspect-square w-full bg-grayscale-light/30">
        <img
          src={item.img}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="p-3">
        <div className="text-sm font-semibold truncate">{item.title}</div>

        <div className="mt-2 text-xs text-grayscale-warm">
          {typeof item.startPrice === "number" && (
            <div>
              시작가{" "}
              <span className="text-primary-accent font-bold">
                {item.startPrice.toLocaleString()}원
              </span>
            </div>
          )}
          {typeof item.currentPrice === "number" && (
            <div>
              현재가{" "}
              <span className="text-primary-accent font-bold">
                {item.currentPrice.toLocaleString()}원
              </span>
            </div>
          )}
        </div>

        <div className="mt-3">
          {item.status === "scheduled" ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-accent/10 px-3 py-1 text-xs text-primary-accent">
              ⏱ {item.timeText}
            </span>
          ) : (
            <button
              type="button"
              className="h-8 w-full rounded-md bg-primary-accent/20 text-xs font-semibold text-primary-accent hover:bg-primary-accent/30"
              onClick={(e) => {
                e.stopPropagation();
                onJoin?.(item);
              }}
            >
              {item.timeText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
