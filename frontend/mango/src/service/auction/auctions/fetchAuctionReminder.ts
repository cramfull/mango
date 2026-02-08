import type { AuctionReminderListType } from "../../../type/auction/auctions/auctionListType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

// 경매 알림 신청
export const postAuctionReminder = async (auctionId: number | string) => {
  const response = await authClient.post(
    `/auction/api/v1/auctions/${auctionId}/reminders`,
  );
  return response.data;
};

// 경매 알림 취소
export const deleteAuctionReminder = async (auctionId: number | string) => {
  const response = await authClient.delete(
    `/auction/api/v1/auctions/${auctionId}/reminders`,
  );
  return response.data;
};

interface AuctionAlarmListProps {
  cursorId?: number;
  size?: number;
}

// 경매 알림 목록
export const getAuctionReminderList = async ({
  cursorId,
  size = 20,
}: AuctionAlarmListProps) => {
  const response = await authClient.get<Response<AuctionReminderListType>>(
    "/auction/api/v1/auctions/reminders",
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
    },
  );

  return response.data.data;
};
