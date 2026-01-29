import { useQueries, Query } from "@tanstack/react-query";
import { getMediaDetail } from "../service/media/fetchMedia";
import type { MediaDetailResType } from "../type/media/mediaType";

// Media 올린 후 업로드 상태 확인 hook
const useMediaStatus = (mediaIds: number[]) => {
  const results = useQueries({
    queries: mediaIds.map((id) => ({
      queryKey: ["mediaStatus", id],
      queryFn: () => getMediaDetail(id),
      refetchInterval: (query: Query<MediaDetailResType, Error>) => {
        const status = query.state.data?.status;
        return status === "COMPLETED" || status === "FAILED" ? false : 2000;
      },
    })),
  });

  const isAllCompleted =
    mediaIds.length > 0 &&
    results.every((res) => res.data?.status === "COMPLETED");

  const isAnyFailed = results.some((res) => res.data?.status === "FAILED");

  return {
    isAllCompleted,
    isAnyFailed,
    isLoading: results.some((res) => res.isLoading),
    results,
  };
};

export default useMediaStatus;
