import type { AuctionListType } from "../../../type/auction/auctions/auctionListType";
import type Response from "../../../type/response";
import client from "../../client";

interface AuctionListProps {
  cursorId?: number;
  size?: number;
  categoryIds?: number[];
  status?: string;
}

// 경매 리스트 조회
export const getAuctionList = async ({
  cursorId,
  size = 20,
  categoryIds,
  status,
}: AuctionListProps) => {
  const response = await client.get<Response<AuctionListType>>(
    "/auction/api/v1/auctions",
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
        ...(categoryIds?.length && { categoryIds }),
        ...(status && { status }),
      },
      withCredentials: true,
    },
  );

  return response.data.data;
};

export default getAuctionList;
