import type { AuctionLikeListType } from "../../../type/auction/auctions/auctionListType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

// 경매 찜
export const postAuctionLike = async (auctionId: number | string) => {
  const response = await authClient.post(
    `/auction/api/v1/auctions/${auctionId}/likes`,
  );
  return response;
};

// 경매 찜 취소
export const deleteAuctionLike = async (auctionId: number | string) => {
  const response = await authClient.delete(
    `/auction/api/v1/auctions/${auctionId}/likes`,
  );
  return response;
};

interface AuctionLikeListProps {
  cursorId?: number;
  size?: number;
}

// 찜한 경매 목록
export const getAuctionLikeList = async ({
  cursorId,
  size = 20,
}: AuctionLikeListProps) => {
  const response = await authClient.get<Response<AuctionLikeListType>>(
    "/auction/api/v1/auctions/likes",
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
    },
  );

  return response.data.data;
};
