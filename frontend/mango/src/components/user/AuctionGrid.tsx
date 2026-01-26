import { type AuctionStatus } from "../auction/AuctionItemCard";

export type AuctionItem = {
  id: string;
  img: string;
  title: string;
  status: AuctionStatus;
};

type Props = {
  title: string;
  items: AuctionItem[];
  columns?: 3 | 4 | 5;
};

const AuctionGrid = ({ title, items, columns = 4 }: Props) => {
  const gridCols =
    columns === 3
      ? "grid-cols-3"
      : columns === 5
        ? "grid-cols-5"
        : "grid-cols-4";

  return (
    <section>
      <h3 className="mb-4 font-extrabold">{title}</h3>

      <div className={`grid ${gridCols} gap-1.5`}>
        {items.map((item) => {
          const isReady = item.status === "READY";
          const isOpened = item.status === "OPENED";
          const isProgress = item.status === "PROGRESS";
          const isEnded = item.status === "SOLD" || item.status === "EXPIRED";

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
              className="relative aspect-square overflow-hidden bg-grayscale-light/30"
            >
              <img
                src={item.img}
                alt={item.title}
                className="h-full w-full object-cover"
                draggable={false}
              />
              {isEnded && (
                <div className="absolute inset-0 flex bg-black/50">
                  <span className="absolute left-2 top-2 rounded-full bg-grayscale-strong px-1.5 py-0.5 text-[10px] font-medium text-white">
                    {item.status === "SOLD" ? "낙찰 완료" : "유찰"}
                  </span>
                </div>
              )}

              {badge && (
                <span
                  className={`absolute left-2 top-2 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${badge.cls}`}
                >
                  {badge.text}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default AuctionGrid;
