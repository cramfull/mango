import type Response from "../../../type/response";
import type { UserType } from "../../../type/user/userType";
import authClient from "../../authClient";
import client from "../../client";

export const getUsers = async (userId: string, isMyPage: boolean) => {
  if (isMyPage) {
    const response = await authClient.get<Response<UserType>>(
      `/core/api/v1/users/${userId}`,
    );
    return response.data.data;
  } else {
    const response = await client.get<Response<UserType>>(
      `/core/api/v1/users/${userId}`,
    );
    return response.data.data;
  }
};

export const deleteUser = async () => {
  const response = await authClient.delete("/core/api/v1/users");
  return response.data;
};

export const patchUser = async (
  nickname: string,
  description: string,
  profileMediaId?: number,
) => {
  const response = await authClient.patch("/core/api/v1/users", {
    nickname,
    description,
    profileMediaId,
  });
  return response.data;
};
