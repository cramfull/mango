import type { ChatHistoryType } from "../../../type/auction/chat/chatHistoryType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

const getChatHistory = async (
  roomId: number,
  size: number = 20,
  cursorId?: number,
  by: string = "UP",
) => {
  const response = await authClient.get<Response<ChatHistoryType>>(
    cursorId
      ? `/auction/api/v1/auctions/${roomId}/chat/history?cursorId=${cursorId}&size=${size}&by=${by}`
      : `/auction/api/v1/auctions/${roomId}/chat/history?size=${size}&by=${by}`,
  );
  return response.data.data;
};

export default getChatHistory;
