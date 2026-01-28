import { type MediaDetailResType } from "../../type/media/mediaType";
import type Response from "../../type/response";
import authClient from "../authClient";

// 통합 이미지/영상 업로드
export const postMedia = async (files: File[]) => {
  const response = await authClient.post<Response<number[]>>(`/api/v1/media`, {
    files: files,
  });

  return response;
};

// 미디어 상세 조회
export const getMediaDetail = async (mediaId: number) => {
  const response = await authClient.get<Response<MediaDetailResType>>(
    `/api/v1/media/${mediaId}`,
  );
  return response.data.data;
};
