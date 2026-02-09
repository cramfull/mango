import type { AuctionRegisterResType } from "../../../type/auction/auctions/auctionRegisterType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

// 경매 등록
const postAuction = async (
  categoryId: number,
  title: string,
  description: string,
  startPrice: number,
  minPrice: number,
  startAt: string,
  freshness: number,
  mediaIds: number[],
) => {
  const response = await authClient.post<Response<AuctionRegisterResType>>(
    "/auction/api/v1/auctions",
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

  return response.data.data;
};

export default postAuction;
