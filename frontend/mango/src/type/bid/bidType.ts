import type { MediaStatusType } from "../media/mediaType";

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
  reminderCount: number;
  likeCount: number;
  mediaStatus: MediaStatusType;
  totalMediaCount: number;
  completedMediaCount: number;
  bid: BidItem | null;
}

// Bid Item (The main item in the list)
export interface BidItem {
  id: number; // bidId
  price: number; // My Bid Price
  escrowStatus: 'HOLD' | 'SETTLED' | 'REFUNDED'; // "HOLD" (결제완료/거래중), "SETTLED" (구매확정), "REFUNDED" (환불)
  createdAt: string;
}

// API Response
export interface BidHistoryResponse {
  cursor: {
    hasNext: boolean;
    nextCursorId: number | null;
  };
  sort: {
    order: string;
    sortBy: string;
  };
  contents: AuctionSimpleResponseDto[];
}

export interface DeliveryUpdateRequest {
    courier: string;
    trackingNumber: string;
}

export interface DeliveryAddress {
    id?: number;
    name: string;
    phoneNumber: string;
    address: string;
    addressDetail: string;
    zipCode?: string;
    courier?: string;
    trackingNumber?: string;
}

export interface BidDetailData {
    id: number;
    createdAt: string;
    price: number;
    auctionId: number;
    title: string;
    delivery: DeliveryAddress;
    isDefaultAddress?: boolean;
    alias?: string;
    escrowStatus?: string;
}

export interface BidDetailResponse {
    message: string;
    data: BidDetailData;
}
