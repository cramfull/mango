export interface SearchCategory {
  id: number;
  name: string;
}

export interface SearchWriter {
  userId: number;
  nickname: string;
  profileImage: string;
}

export type SearchTab = "auction-on" | "auction-off" | "board-buy" | "board-bye";

// 공통 필드
interface BaseSearchItem {
  id: number;
  title: string;
  thumbnailUrl: string;
  category: SearchCategory;
  createdAt: string;
}

// 경매 아이템 (Auction)
export interface SearchAuctionItem extends BaseSearchItem {
  viewCount: number;
  mediaStatus: string;
  totalMediaCount: number;
  completedMediaCount: number;
  startPrice: number;
  minPrice: number;
  openAt: string;
  startAt: string;
  endAt: string;
  auctionStatus: "READY" | "OPENED" | "PROGRESS" | "SOLD" | "EXPIRED";
  isOwner: boolean;
  isLiked: boolean;
  writer: SearchWriter;
}

// 게시글 아이템 (Board)
export interface SearchBoardItem extends BaseSearchItem {
  boardId: number;
  viewCount: number;
  mediaStatus: string;
  totalMediaCount: number;
  completedMediaCount: number;
  commentCount: number;
  writer: SearchWriter;
  status: "BUY" | "BYE" | "DONE";
}

// 검색 결과 응답 (contents는 탭에 따라 다름)
export interface SearchResponse<T> {
  cursor: {
    nextCursorId: number;
    nextCursorValue: string;
    hasNext: boolean;
  };
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  contents: T[];
}
