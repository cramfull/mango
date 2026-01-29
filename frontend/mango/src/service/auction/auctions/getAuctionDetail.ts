import type { AuctionDetailType } from "../../../type/auction/auctions/auctionDetailType";
import type Response from "../../../type/response";
import client from "../../client";

export const getAuctionDetail = async (auctionId: string) => {
  const response = await client.get<Response<AuctionDetailType>>(
    `/api/v1/auctions/${auctionId}`,
  );
  return response.data.data;
};
