import { useNavigate } from "react-router-dom";
import type { SearchAuctionItem, SearchBoardItem } from "../../type/search/searchType";

interface SearchListItemProps {
  item: SearchAuctionItem | SearchBoardItem;
  type: "auction" | "buy" | "bye"; // To distinguish rendering logic and navigation
}

const SearchListItem = ({ item, type }: SearchListItemProps) => {
  const navigate = useNavigate();



  const isAuction = type === 'auction';

  const auctionItem = isAuction ? (item as SearchAuctionItem) : null;
  const boardItem = !isAuction ? (item as SearchBoardItem) : null;



  const handleClick = () => {
    if (isAuction && auctionItem) {
        navigate(`/auction/detail/${item.id}`);
    } else if (!isAuction && boardItem) {
        // boardId가 있으면 boardId를, 없으면 id를 사용 (API 응답 확인 필요)
        const targetId = boardItem.boardId || item.id;
        if (type === 'buy') {
            navigate(`/board/buy/${targetId}`);
        } else {
            navigate(`/board/bye/${targetId}`);
        }
    }
  };

  const renderAuctionStatus = (status: string) => {
    let label = "";
    let colorClass = "";

    switch (status) {
      case "READY":
        label = "경매 예정";
        colorClass = "bg-primary-accent text-white"; 
        break;
      case "OPENED":
        label = "경매 임박";
        colorClass = "bg-alert-error text-white";
        break;
      case "PROGRESS":
        label = "경매중";
        colorClass = "bg-alert-success text-white";
        break;
      case "SOLD":
        label = "낙찰";
        colorClass = "bg-[#00a7ff] text-white";
        break;
      case "EXPIRED":
        label = "유찰";
        colorClass = "bg-[#8e8e93] text-white";
        break;
      default:
        return null;
    }

    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
        {label}
      </span>
    );
  };
  
  // renderBoardStatus function removed as per instruction

  return (
    <div 
      className={`
        flex flex-row md:flex-col 
        gap-4 p-4 md:p-0 
        border-b md:border-none border-grayscale-border 
        cursor-pointer hover:bg-background-warm md:hover:bg-transparent transition 
        text-left
        ${isAuction && (auctionItem?.auctionStatus === 'SOLD' || auctionItem?.auctionStatus === 'EXPIRED') ? "opacity-60 mix-blend-multiply" : ""}
      `}
      onClick={handleClick}
    >
      {/* 썸네일 */}
      <div className="w-24 h-24 md:w-full md:h-auto md:aspect-square shrink-0 rounded-md overflow-hidden bg-gray-100 relative">
        <img
            src={
              item.thumbnailUrl 
                ? (item.thumbnailUrl.startsWith('http') ? item.thumbnailUrl : `https://${item.thumbnailUrl}`)
                : "/mango.svg"
            } 
            alt={item.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = "/mango.svg";
            }}
        />
        {/* 지난 경매(낙찰/유찰) 오버레이 */}
        {isAuction && (auctionItem?.auctionStatus === 'SOLD' || auctionItem?.auctionStatus === 'EXPIRED') && (
            <div className="absolute inset-0 bg-black/10"></div>
        )}
      </div>

      {/* 정보 */}
      {/* 정보 */}
      <div className="flex flex-col justify-between grow py-1 md:py-1 text-left w-full h-full">
        {isAuction ? (
            // 경매 아이템 레이아웃
            <>
                <div className="flex flex-col">
                     {/* 작성자 (경매도 추가) */}
                    <div className="text-xs text-grayscale-default mb-0.5 text-left truncate">
                        {auctionItem?.writer?.nickname || "작성자"}
                    </div>

                    {/* 제목 */}
                    <h3 className="text-sm md:text-base font-medium line-clamp-1 md:line-clamp-2 text-left mb-1">
                        {item.title}
                    </h3>
                    
                    {/* 가격: 시작가 primary-accent */}
                    <div className="text-left font-bold text-base md:text-lg text-primary-accent mb-1">
                        <span className="text-xs font-normal mr-1">시작가</span>
                        {auctionItem && `${auctionItem.startPrice.toLocaleString()}원`}
                    </div>
                </div>

                {/* 하단: 태그 (카테고리 + 상태) */}
                <div className="flex items-center gap-1.5 mt-auto">
                    {/* 카테고리 */}
                    <span className="shrink-0 px-1.5 py-0.5 rounded-full bg-alert-notice text-white text-[10px] md:text-xs font-medium">
                        {item.category.name}
                    </span>
                    {auctionItem && renderAuctionStatus(auctionItem.auctionStatus)}
                </div>
            </>
        ) : (
            // 게시판 아이템 레이아웃
            <>
                <div className="flex flex-col">
                     {/* 작성자 */}
                    <div className="text-xs text-grayscale-default mb-0.5 text-left truncate">
                        {boardItem?.writer.nickname}
                    </div>

                    {/* 제목 */}
                    <h3 className="text-sm md:text-base font-medium line-clamp-1 md:line-clamp-2 text-left mb-2">
                        {item.title}
                    </h3>
                </div>

                {/* 하단: 카테고리 태그 */}
                <div className="flex items-center mt-auto">
                    {/* 카테고리 */}
                    <span className="px-1.5 py-0.5 rounded-full bg-alert-notice text-white text-[10px] md:text-xs font-medium truncate">
                        {item.category.name}
                    </span>
                </div>
            </>
        )}
      </div>
    </div>
  );
};

export default SearchListItem;
