import type { AuctionListType } from "../../../type/auction/auctions/auctionListType";
import type Response from "../../../type/response";
import authClient from "../../authClient";
import client from "../../client";

interface AuctionListProps {
  by?: 'SOON' | 'LATEST'
  cursorId?: number;
  cursorValue?: string;
  size?: number;
  categoryIds?: number[];
  status?: "ready" | "opened" | "progress" | "past";


  isUser: boolean;
}

// 경매 리스트 조회
export const getAuctionList = async ({
  by = 'SOON',
  cursorId,
  cursorValue,
  size = 20,
  categoryIds,
  status,
  isUser,
}: AuctionListProps) => {
  if (isUser) {
    const response = await authClient.get<Response<AuctionListType>>(
      "/auction/api/v1/auctions",
      {
        params: {
          by,
          size,
          ...(cursorId !== undefined && { cursorId }),
          ...(by === 'SOON' && cursorValue && { cursorValue }),
          ...(categoryIds?.length && { categoryIds: categoryIds.join(",") }),
          ...(status && { status }),
        },
        withCredentials: true,
      },
    );

    return response.data.data;
  } else {
    const response = await client.get<Response<AuctionListType>>(
      "/auction/api/v1/auctions",
      {
        params: {
          by,
          size,
          ...(cursorId !== undefined && { cursorId }),
          ...(by === 'SOON' && cursorValue && { cursorValue }),
          ...(categoryIds?.length && { categoryIds }),
          ...(status && { status }),
        },
        withCredentials: true,
      },
    );

    return response.data.data;
  }
};

interface UserAuctionListProps {
  userId: number;
  cursorId?: number;
  size?: number;
}

export const getUserAuctionList = async ({
  userId,
  cursorId,
  size,
}: UserAuctionListProps) => {
  const response = await authClient.get<Response<AuctionListType>>(
    `/api/v1/auctions/users/${userId}`,
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
    },
  );

  return response.data.data;
};
