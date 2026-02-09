import type { UserAuctionResType } from "../../../type/auction/user/userAuctions"
import type Response from "../../../type/response"
import authClient from "../../authClient"

export const getUserAuctionList = async (userId: string | number, cursorId?: number, size: number = 20) => {
    const response = await authClient.get<Response<UserAuctionResType>>(`/auction/api/v1/auctions/users/${userId}`,
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
      withCredentials: true,
    },
    )
    return response.data.data
}