import type Response from "../../../type/response";
import client from "../../client";

export const sendCode = async (phone: string) => {
  const response = await client.post(
    "/core/api/v1/auth/send-code",
    { phone: phone },
    { withCredentials: true },
  );
  return response;
};

export const checkCode = async (phone: string, code: string) => {
  const response = await client.post<Response<{ isRegistered: boolean }>>(
    "/core/api/v1/auth/check-code",
    { phone: phone, code: code },
    { withCredentials: true },
  );
  return response.data.data;
};
