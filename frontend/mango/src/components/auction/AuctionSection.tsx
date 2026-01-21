import AuctionItemCard, { type AuctionItem } from "./AuctionItemCard";

type Props = {
  liveItems: AuctionItem[];
  upcomingItems: AuctionItem[];

  onPrevLive?: () => void;
  onNextLive?: () => void;
  onPrevUpcoming?: () => void;
  onNextUpcoming?: () => void;

  onItemClick?: (item: AuctionItem) => void;
  onJoin?: (item: AuctionItem) => void;
};

export default function AuctionSection({
  liveItems,
  upcomingItems,
  onItemClick,
  onJoin,
}: Props) {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* 진행예정 */}
      <div className="relative rounded-md border border-grayscale-light p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">진행 예정인 경매</h2>
          <button
            type="button"
            className="text-xl leading-none text-grayscale-warm"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {upcomingItems.map((x) => (
            <AuctionItemCard
              key={x.id}
              item={x}
              onClick={onItemClick}
              onJoin={onJoin}
            />
          ))}
        </div>
      </div>

      {/* 진행중 */}
      <div className="relative rounded-md border border-grayscale-light p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">진행 중인 경매</h2>
          <button
            type="button"
            className="text-xl leading-none text-grayscale-warm"
          >
            ›
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {liveItems.map((x) => (
            <AuctionItemCard
              key={x.id}
              item={x}
              onClick={onItemClick}
              onJoin={onJoin}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
