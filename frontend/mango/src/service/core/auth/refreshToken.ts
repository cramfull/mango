import type { TokenType } from "../../../type/auth/tokenType";
import type Response from "../../../type/response";
import client from "../../client";

const refreshToken = async () => {
  const response = await client.post<Response<TokenType>>(
    "/core/api/v1/auth/refresh",
    {},
    { withCredentials: true },
  );
  return response.data.data;
};

export default refreshToken;
