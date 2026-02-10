import { useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";
import BoardPostCard, {
  type CommunityPost,
} from "../../components/board/BoardPostCard";
import {
  getBoardList,
  type BoardSort,
  type BoardType,
} from "../../service/core/boards/fetchBoardList";
import useAuthStore from "../../store/auth/useAuthStore";
import { useInfiniteQuery } from "@tanstack/react-query";

type Props = { type: BoardType };

export default function BoardListPage({ type }: Props) {
  const navigate = useNavigate();
  const { userType } = useAuthStore();
  const [sort, setSort] = useState<BoardSort>("latest");
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: loading,
    isError,
    error,
  } = useInfiniteQuery<any, Error, any[]>({
    queryKey: ["boardList", type, sort],
    queryFn: ({ pageParam }) =>
      getBoardList(
        type,
        sort,
        pageParam as number | undefined,
        undefined, // cursorValue는 일단 생략하거나 API 명세에 따라 추가
      ),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) =>
      lastPage.data?.cursor?.hasNext
        ? lastPage.data.cursor.nextCursorId
        : undefined,
    select: (data) => data.pages.flatMap((page) => page.data?.contents ?? []),
  });

  const { ref: inViewRef } = useInView({
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
  });

  const errorMsg = isError ? (error as any)?.message || "목록을 불러오지 못했습니다." : null;

  // 화면에 보여줄 posts
  const posts = useMemo(() => {
    const contents = data || [];
    const mapped: CommunityPost[] = contents.map((it: any) => ({
      id: it.boardId,
      title: it.title,
      img:
        it.thumbnailUrl && !it.thumbnailUrl.startsWith("http")
          ? `https://${it.thumbnailUrl}`
          : it.thumbnailUrl ?? undefined,
      created_at: it.createdAt,
      view_count: it.viewCount,
      popularityScore: it.popularityScore,

      categoryId: it.category?.id ?? null,
      categoryName: it.category?.name ?? null,
      writer: it.writer
        ? {
          id: it.writer.userId,
          nickname: it.writer.nickname,
          profileImage: it.writer.profileImage,
        }
        : undefined,
      /** 이미지는 없는데 미디어 개수가 0보다 크면 처리 중(Pending)으로 간주 */
      isPending: !it.thumbnailUrl && (it.totalMediaCount ?? 0) > 0,
    }));
    return mapped;
  }, [data]);

  const handleClick = (post: CommunityPost) => {
    navigate(`/board/detail/${post.id}`);
  };

  const goUpload = () => {
    navigate(`/board/upload`);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-6 md:px-6 lg:px-6 py-4">
      <div className="mt-6 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setSort("latest")}
            className={[
              "rounded-md px-2 py-1",
              sort === "latest"
                ? "font-extrabold text-grayscale-dark"
                : "text-grayscale-dark/50 hover:text-grayscale-dark/70",
            ].join(" ")}
          >
            최신순
          </button>
          <span className="text-grayscale-dark/50">|</span>
          <button
            type="button"
            onClick={() => setSort("popular")}
            className={[
              "rounded-md px-2 py-1",
              sort === "popular"
                ? "font-extrabold text-grayscale-dark"
                : "text-grayscale-dark/50 hover:text-grayscale-dark/70",
            ].join(" ")}
          >
            인기순
          </button>
        </div>
        {userType === "User" && (
          <button
            type="button"
            onClick={goUpload}
            className="rounded-full text-primary-accent px-4 py-2 text-sm font-extrabold"
          >
            글쓰기
          </button>
        )}
      </div>

      <section>
        {loading && (
          <div className="py-16 text-center text-sm text-grayscale-dark/60">
            불러오는 중...
          </div>
        )}

        {!loading && errorMsg && (
          <div className="py-16 text-center text-sm text-red-500">
            {errorMsg}
          </div>
        )}

        {!loading && !errorMsg && posts.length === 0 && (
          <div className="py-20 text-center text-sm text-grayscale-dark/60">
            아직 올라온 게시글이 없어요. 게시글을 작성해보세요!
          </div>
        )}

        {!loading && !errorMsg && posts.length > 0 && (
          <div className="grid gap-x-3.5 gap-y-12 grid-cols-2 lg:grid-cols-4">
            {posts.map((post: CommunityPost) => (
              <BoardPostCard key={post.id} post={post} type={type} onClick={handleClick} />
            ))}
          </div>
        )}

        {/* Infinite Scroll Trigger */}
        <div ref={inViewRef} className="h-10 w-full flex items-center justify-center">
          {isFetchingNextPage && (
            <div className="text-sm text-grayscale-dark/50">더 불러오는 중...</div>
          )}
        </div>
      </section>
    </main>
  );
}
