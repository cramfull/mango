import authClient from "../authClient";
import client from "../client";

import type Response from "../../type/response";
import type {
  ContentType,
  MixedContentResponse,
} from "../../type/snap/snapType";

export const getSnapList = async (isUser: boolean) => {
  if (isUser) {
    const response = await authClient.get<Response<MixedContentResponse>>(
      `/core/api/v1/shorts`,
      {
        withCredentials: true,
      },
    );

    return response.data.data;
  } else {
    const response = await client.get<Response<MixedContentResponse>>(
      `/core/api/v1/shorts`,
      {
        withCredentials: true,
      },
    );

    return response.data.data;
  }
};

export const postSnapView = async (id: number, type: ContentType) => {
  const response = await authClient.post("/core/api/v1/shorts/view", {
    id: id,
    type: type,
  });

  return response.data;
};
