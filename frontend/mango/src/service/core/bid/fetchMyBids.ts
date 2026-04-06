import authClient from "../../../service/authClient";
import type { BidHistoryResponse } from "../../../type/bid/bidType";
import type Response from "../../../type/response";

interface GetMyBidsParams {
  cursorId?: number;
  size?: number;
}

export const getMyBids = async ({ cursorId, size = 20 }: GetMyBidsParams) => {
  const params: any = { size };
  if (cursorId) {
    params.cursorId = cursorId;
  }

  const response = await authClient.get<Response<BidHistoryResponse>>("/auction/api/v1/bids/users", {
    params,
  });
  
  return response.data.data;
};
