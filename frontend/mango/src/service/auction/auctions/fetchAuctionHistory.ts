import type { AuctionListType } from "../../../type/auction/auctions/auctionListType";
import authClient from "../../authClient";
import type Response from "../../../type/response";

export const getAuctionHistoryList = async (cursor?: string, size?: number) => {
  const response = await authClient.get<Response<AuctionListType>>(
    "/auction/api/v1/auctions/history",
    {
      params: {
        size,
        ...(cursor !== undefined && { cursor }),
      },
      withCredentials: true,
    },
  );

  return response.data.data;
};
