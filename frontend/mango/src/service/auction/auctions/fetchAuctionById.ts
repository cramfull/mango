import type { AuctionDetailType } from "../../../type/auction/auctions/auctionDetailType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

// 경매 상세 정보 조회
export const getAuctionDetail = async (auctionId: string) => {
  const response = await authClient.get<Response<AuctionDetailType>>(
    `/auction/api/v1/auctions/${auctionId}`,
  );
  return response.data.data;
};

// 경매 정보 수정
export const patchAuction = async (
  auctionId: string,
  categoryId: number,
  title: string,
  description: string,
  startPrice: number,
  minPrice: number,
  startAt: string,
  freshness: number,
  mediaIds: number[]
) => {
  const response = await authClient.patch(
    `/auction/api/v1/auctions/${auctionId}`,
    {
      categoryId: categoryId,
      title: title,
      description: description,
      startPrice: startPrice,
      minPrice: minPrice,
      startAt: startAt,
      freshness: freshness,
      mediaIds: mediaIds,
    },
  );

  return response.data;
};

// 경매 정보 삭제
export const deleteAuction = async (auctionId: string) => {
  const response = await authClient.delete(
    `/auction/api/v1/auctions/${auctionId}`,
  );
  return response.data;
};
