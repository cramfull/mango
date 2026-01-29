import { type MediaDetailResType } from "../../type/media/mediaType";
import type Response from "../../type/response";
import authClient from "../authClient";

// 통합 이미지/영상 업로드
export const postMedia = async (files: File[]) => {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await authClient.post<Response<number[]>>(
    `/media/api/v1/media`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return response.data.data;
};

// 미디어 상세 조회
// 상태랑 url 오는데, 완료인 경우 > 카테고리 분류 요청 > 다시 보내기
export const getMediaDetail = async (mediaId: number) => {
  const response = await authClient.get<Response<MediaDetailResType>>(
    `/media/api/v1/media/${mediaId}`,
  );
  return response.data.data;
};
