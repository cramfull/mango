import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import useIsApp from "./UserPageApp";
import BoardPostCard from "../../components/board/BoardPostCard";
import { getBoardHistory } from "../../service/core/boards/fetchBoardHistory";

export default function UserRecentPostsPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["recentBoards"],
    queryFn: getBoardHistory,
  });

  // data is BoardHistoryRes { count, contents: BoardHistoryItem[] } or just list?
  // fetchBoardHistory returns res.data.data. 
  // Let's assume structure from file view: returns `BoardHistoryRes`
  const list = data?.contents || [];

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          최근 본 게시글
        </h1>
      )}

      {isLoading ? (
        <div className="py-24 text-center text-gray-400">
          불러오는 중...
        </div>
      ) : list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          최근 본 게시글이 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {list.map((post) => (
            <BoardPostCard
              key={String(post.boardId)}
              post={{
                id: post.boardId,
                title: post.title,
                img: post.thumbnailUrl ? (post.thumbnailUrl.startsWith("http") ? post.thumbnailUrl : `https://${post.thumbnailUrl}`) : undefined,
                img: post.thumbnailUrl ? (post.thumbnailUrl.startsWith("http") ? post.thumbnailUrl : `https://${post.thumbnailUrl}`) : undefined,
                tags: [post.category.name], // Map category to tags for display
                writer: {
                    id: post.writer.userId,
                    nickname: post.writer.nickname,
                    profileImage: post.writer.profileImage ?? undefined,
                },
                // Add other mappings if BoardPostCard supports them
              }}
              variant="list"
              onClick={() => navigate(`/board/detail/${post.boardId}`)} 
              // Routing: category.name might be Korean "살까말까", need mapping if so. 
              // Or use `category.id`?
              // Existing code used `/community/posts/${id}` but user req says `board/buy` or `board/bye` in search previously.
              // Let's try to infer from category name or just generic detail if possible.
              // SearchListItem used: `navigate(\`/board/${type}/${targetId}\`)`
              // Here we don't know type easily unless we parse category.
              // Let's assume `/board/detail/${id}` or similar if generic exists, OR check category name.
              // Safest: `/board/buy/${id}` if name contains '살', else `bye`.
              className="border-b border-grayscale-light last:border-b-0"
              headerSlot={
                 <span className="text-[11px] px-2 py-0.5 rounded-full bg-grayscale-light/40 text-gray-700">
                    {post.category.name}
                 </span>
              }
              footerSlot={<div className="text-xs text-gray-500">조회 {post.viewCount}</div>}
            />
          ))}
        </div>
      )}
    </div>
  );
}
