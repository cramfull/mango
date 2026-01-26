import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useIsApp from "./UserPageApp";
import BoardPostCard, {
  type CommunityPost,
} from "../../components/board/BoardPostCard";

type PostCategory = "BUY" | "BYE"; // BUY=살까말까, BYE=버릴까말까

type MyPost = CommunityPost & {
  category: PostCategory;
};

const MOCK: MyPost[] = Array.from({ length: 12 }).map((_, i) => ({
  id: i + 1,
  title: `${i % 2 === 0 ? "살까말까" : "버릴까말까"} 고민중… ${i + 1}`,
  img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
  tags: ["상의", "브랜드", "고민중"],
  category: i % 2 === 0 ? "BUY" : "BYE",
}));

export default function UserPostsPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();

  const [tab, setTab] = useState<PostCategory>("BUY");

  const list = useMemo(() => MOCK, []);
  const filtered = useMemo(
    () => list.filter((p) => p.category === tab),
    [list, tab],
  );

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

      {filtered.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          작성한 글이 없습니다.
        </div>
      ) : (
        <div className="flex flex-col bg-white rounded-lg border border-grayscale-light overflow-hidden">
          {filtered.map((post) => (
            <BoardPostCard
              key={String(post.id)}
              post={post}
              variant="list"
              onClick={() => navigate(`/community/posts/${post.id}`)}
              className="border-b border-grayscale-light last:border-b-0"
              headerSlot={
                post.tags?.length ? (
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 3).map((t) => (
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
