import authClient from "../authClient";
import type { BidDetailResponse, DeliveryUpdateRequest, DeliveryAddress } from "../../type/bid/bidType";

// 낙찰 상세 조회
export const getBidDetail = async (bidId: number) => {
  const response = await authClient.get<BidDetailResponse>(`/auction/api/v1/bids/${bidId}`);
  return response.data;
};

// 운송 정보 수정 (판매자용 - 송장번호)
export const updateDelivery = async (bidId: number, data: DeliveryUpdateRequest) => {
  const response = await authClient.patch<{ message: string }>(`/auction/api/v1/bids/${bidId}/deliveries`, data);
  return response.data;
};

// 배송지 정보 등록 (구매자용 - 주소)
export const registerDeliveryAddress = async (bidId: number, data: DeliveryAddress) => {
  const response = await authClient.patch<{ message: string }>(`/auction/api/v1/bids/${bidId}/deliveries`, data);
  return response.data;
};

// 구매 확정 (구매자용)
export const confirmPurchase = async (bidId: number, delivery?: DeliveryAddress) => {
  const response = await authClient.patch<{ message: string }>(`/auction/api/v1/bids/${bidId}`, delivery);
  return response.data;
};
