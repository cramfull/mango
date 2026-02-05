import { useMemo, useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import useIsApp from "./UserPageApp";
import BoardPostCard from "../../components/board/BoardPostCard";
import { getUserBoards } from "../../service/core/boards/fetchUserBoards";
import type { UserBoardItem } from "../../service/core/boards/fetchUserBoards";

type PostCategory = "BUY" | "BYE"; // BUY=살까말까, BYE=버릴까말까

export default function UserPostsPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const observerRef = useRef<HTMLDivElement>(null);

  const [tab, setTab] = useState<PostCategory>("BUY");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["myBoards", tab],
    queryFn: ({ pageParam }) => getUserBoards(pageParam, 20, tab),
    initialPageParam: undefined as number | null | undefined,
    getNextPageParam: (lastPage) => {
        if (lastPage.cursor.hasNext) {
            return lastPage.cursor.nextCursorId ?? undefined;
        }
        return undefined;
    },
  });

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const list = useMemo(() => {
    return data?.pages.flatMap((page) => page.contents) || [];
  }, [data]);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          내가 쓴 글
        </h1>
      )}

      {/* 카테고리 탭 */}
      <div className="mb-4">
        <div className="inline-flex rounded-lg border border-grayscale-light bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("BUY")}
            className={[
              "px-3 py-1.5 rounded-md text-sm font-semibold transition",
              tab === "BUY"
                ? "bg-primary-accent text-white"
                : "text-gray-700 hover:bg-gray-50",
            ].join(" ")}
          >
            살까말까
          </button>
          <button
            type="button"
            onClick={() => setTab("BYE")}
            className={[
              "px-3 py-1.5 rounded-md text-sm font-semibold transition",
              tab === "BYE"
                ? "bg-primary-accent text-white"
                : "text-gray-700 hover:bg-gray-50",
            ].join(" ")}
          >
            버릴까말까
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-24 text-center text-gray-400">
           불러오는 중...
        </div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          작성한 글이 없습니다.
        </div>
      ) : (
        <>
          <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
            {list.map((post: UserBoardItem) => (
              <BoardPostCard
                key={String(post.boardId)}
                post={{
                    id: post.boardId,
                    title: post.title,
                    img: post.thumbnailUrl ? (post.thumbnailUrl.startsWith("http") ? post.thumbnailUrl : `https://${post.thumbnailUrl}`) : undefined,
                    tags: [post.category.name],
                    writer: {
                        id: post.writer.userId,
                        nickname: post.writer.nickname,
                        profileImage: post.writer.profileImage ?? undefined,
                    },
                }}
                variant="list"
                onClick={() => navigate(`/board/detail/${post.boardId}`)}
                className="border-b border-grayscale-light last:border-b-0"
                headerSlot={
                   <span className="text-[11px] px-2 py-0.5 rounded-full bg-grayscale-light/40 text-gray-700">
                      {post.category.name}
                   </span>
                }
                footerSlot={
                    <div className="flex gap-2 text-xs text-gray-500">
                        <span>조회 {post.viewCount}</span>
                        <span>댓글 {post.commentCount}</span>
                    </div>
                }
              />
            ))}
          </div>
          
          {/* Sentinel */}
          <div ref={observerRef} className="h-10 flex items-center justify-center">
             {isFetchingNextPage && <span className="text-gray-400 text-sm">더 불러오는 중...</span>}
          </div>
        </>
      )}
    </div>
  );
}
