import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import useIsApp from "./UserPageApp";
import BoardPostCard, {
  type CommunityPost,
} from "../../components/board/BoardPostCard";

const MOCK: CommunityPost[] = Array.from({ length: 8 }).map((_, i) => ({
  id: i + 1,
  title: `살까말까 고민중… ${i + 1}`,
  img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
  tags: ["상의", "브랜드", "고민중"],
}));

export default function UserRecentPostsPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();

  const list = useMemo(() => MOCK, []);

  return (
    <div className="w-full">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          최근 본 게시글
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          최근 본 게시글이 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {list.map((post) => (
            <BoardPostCard
              key={String(post.id)}
              post={post}
              variant="list"
              onClick={() => navigate(`/community/posts/${post.id}`)}
              className="border-b border-grayscale-light last:border-b-0"
              headerSlot={
                post.tags?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 3).map((t: string) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-grayscale-light/40 text-gray-700"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                ) : null
              }
              footerSlot={<div className="text-xs text-gray-500">댓글 12</div>}
            />
          ))}
        </div>
      )}
    </div>
  );
}
