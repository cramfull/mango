import client from "../../client";
import type Response from "../../../type/response";
import type { SocialInfoType } from "../../../type/auth/socialType";
import type { TokenType } from "../../../type/auth/tokenType";

export const fetchSocialInfo = async () => {
  const response = await client.get<Response<SocialInfoType>>(
    "/api/v1/auth/social-info",
    {
      withCredentials: true,
    },
  );
  return response.data.data;
};

export const fetchNewSocialCompletion = async (
  nickname: string,
  name: string,
  phone: string,
  zipcode: string,
  address: string,
  addressDetail: string,
  email: string,
) => {
  const response = await client.post<Response<TokenType>>(
    "/api/v1/auth/social-completion",
    {
      nickname: nickname,
      name: name,
      phone: phone,
      zipcode: zipcode,
      address: address,
      addressDetail: addressDetail,
      email: email,
    },
    { withCredentials: true },
  );

  return response.data.data;
};

export const fetchSyncSocialCompletion = async (phone: string) => {
  const response = await client.post(
    "/api/v1/auth/social-completion",
    {
      phone: phone,
    },
    { withCredentials: true },
  );

  return response.data;
};
