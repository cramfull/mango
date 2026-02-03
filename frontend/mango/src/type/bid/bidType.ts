
// Common Auction Simple DTO (nested in BidItem)
export interface AuctionSimpleResponseDto {
  id: number;
  title: string;
  thumbnailUrl: string;
  startPrice: number;
  minPrice: number;
  viewCount: number;
  openAt: string;
  startAt: string;
  endAt: string;
  auctionStatus: "READY" | "OPENED" | "PROGRESS" | "SOLD" | "EXPIRED";
  category: {
    id: number;
    name: string;
  };
  isOwner: boolean;
  isLiked: boolean;
  isReminder: boolean;
  mediaStatus: string; // "COMPLETED"
  totalMediaCount: number;
  completedMediaCount: number;
}

// Bid Item (The main item in the list)
export interface BidItem {
  id: number; // bidId
  price: number; // My Bid Price
  escrowStatus: string; // "HOLD", etc. (Add exact enums if known, e.g. WAIT, CONFIRM)
  createdAt: string;
  auctionSimpleResponseDto: AuctionSimpleResponseDto;
}

// API Response
export interface BidHistoryResponse {
  cursor: {
    hasNext: boolean;
    nextCursorId: number | null;
    totalElements: number | null;
  };
  sort: {
    order: string;
    field: string;
  };
  contents: BidItem[];
}
