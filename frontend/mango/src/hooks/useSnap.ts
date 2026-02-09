import { useInfiniteQuery } from "@tanstack/react-query";
import { getSnapList } from "../service/snap/fetchSnap";
import useAuthStore from "../store/auth/useAuthStore";

export const useSnap = () => {
  const { userType } = useAuthStore();
  const isUser = userType === "User";

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, isError } =
    useInfiniteQuery({
      queryKey: ["snapList", userType],
      queryFn: async () => await getSnapList(isUser),
      initialPageParam: 0,
      getNextPageParam: (lastPage, allPages) =>
        lastPage.contents.length === 0 ? undefined : allPages.length,
      select: (data) => {
        const allContents = data.pages.flatMap((page) => page.contents);
        // Use a Set to keep track of unique IDs
        const seen = new Set<string>();
        return allContents.filter((content) => {
          const id =
            content.type === "AUCTION"
              ? (content.content as any)?.id
              : (content.content as any)?.boardId;
          const key = `${content.type}-${id}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      },
    });

  return {
    snapList: data,
    fetchNextSnapPage: fetchNextPage,
    hasMoreSnaps: hasNextPage,
    isFetchingMoreSnaps: isFetchingNextPage,
    isSnapsLoading: isLoading,
    isSnapsError: isError,
  };
};
