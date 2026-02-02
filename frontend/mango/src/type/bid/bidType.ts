
export interface DeliveryInfo {
  id: number;
  name: string;
  phoneNumber: string;
  address: string;
  addressDetail: string;
  courier?: string | null;
  trackingNumber?: string | null;
}

export interface BidDetailResponse {
  message: string;
  data: {
    id: number;
    createdAt: string;
    price: number;
    auctionId: number;
    title: string;
    delivery: DeliveryInfo;
    isDefaultAddress: boolean;
    alias: string;
    escrowStatus: string;
  };
}

export interface DeliveryUpdateRequest {
  courier: string;
  trackingNumber: string;
}
