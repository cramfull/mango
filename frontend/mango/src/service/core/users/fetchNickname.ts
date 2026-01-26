import type Response from "../../../type/response";
import client from "../../client";

export const checkNickname = async (nickname: string) => {
  const response = await client.get<Response<{ available: boolean }>>(
    `/api/v1/users/check-nickname?nickname=${nickname}`,
  );
  return response.data.data;
};
