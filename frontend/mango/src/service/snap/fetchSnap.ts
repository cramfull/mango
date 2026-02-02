import authClient from "../authClient";

import type Response from "../../type/response";
import type {
  ContentType,
  MixedContentResponse,
} from "../../type/snap/snapType";

interface SnapListProps {
  cursorId?: number;
  size?: number;
}

export const getSnapList = async ({ cursorId, size = 10 }: SnapListProps) => {
  const response = await authClient.get<Response<MixedContentResponse>>(
    `/core/api/v1/shorts`,
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
      withCredentials: true,
    },
  );

  return response.data.data;
};

export const postSnapView = async (id: number, type: ContentType) => {
  const response = await authClient.post("/core/api/v1/shorts/view", {
    id: id,
    type: type,
  });

  return response.data;
};
