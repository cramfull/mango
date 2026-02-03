import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import CategoryBar from "../../components/list/CategoryBar";
import BoardPostCard, {
  type CommunityPost,
} from "../../components/board/BoardPostCard";
import {
  getBoardList,
  type BoardSort,
  type BoardType,
} from "../../service/core/boards/fetchBoardList";
import useAuthStore from "../../store/auth/useAuthStore";

type Props = { type: BoardType };

export default function BoardListPage({ type }: Props) {
  const navigate = useNavigate();
  const { userType } = useAuthStore();
  const [sort, setSort] = useState<BoardSort>("latest");
  // API로 받아온 리스트
  const [apiPosts, setApiPosts] = useState<CommunityPost[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState<number | null>(null);

  // 업로드에서 넘어온 새 글을 로컬 리스트에 반영
  useEffect(() => {
    let alive = true;

    setLoading(true);
    setErrorMsg(null);

    getBoardList(type, sort)
      .then((res) => {
        if (!alive) return;
        const contents = res?.data?.contents ?? [];
        const mapped: CommunityPost[] = contents.map((it: any) => ({
          id: it.boardId,
          title: it.title,
          img:
            it.thumbnailUrl && !it.thumbnailUrl.startsWith("http")
              ? `https://${it.thumbnailUrl}`
              : it.thumbnailUrl || "/mango.svg",
          created_at: it.createdAt,
          view_count: it.viewCount,
          popularityScore: it.popularityScore,

          categoryId: it.category?.id ?? null,
          categoryName: it.category?.name ?? null,
        }));

        setApiPosts(mapped);
      })
      .catch((err) => {
        if (!alive) return;
        setErrorMsg(err?.message ?? "목록을 불러오지 못했습니다.");
        setApiPosts([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [type, sort]);

  // 화면에 보여줄 posts = 로컬 새글 + API 글 (중복 제거)
  const posts = useMemo(() => {
    return apiPosts;
  }, [apiPosts]);

  // 정렬은 서버가 해준다고 가정하면 굳이 프론트에서 안 해도 됨
  // (서버 정렬이 확실하면 아래 sortedPosts 대신 posts 그대로 렌더해도 됨)
  const sortedPosts = useMemo(() => {
    const copy = [...posts];
    if (sort === "latest") {
      copy.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
    } else {
      // 인기순 (popularityScore가 있으면 그걸로, 없으면 조회수)
      copy.sort((a, b) => {
        const scoreA = a.popularityScore ?? a.view_count ?? 0;
        const scoreB = b.popularityScore ?? b.view_count ?? 0;
        return scoreB - scoreA;
      });
    }
    return copy;
  }, [posts, sort]);

  const filteredPosts = useMemo(() => {
    if (categoryId === null) return sortedPosts;
    return sortedPosts.filter((p) => p.categoryId === categoryId);
  }, [sortedPosts, categoryId]);

  const handleClick = (post: CommunityPost) => {
    navigate(`/board/${type}/${post.id}`);
  };

  const goUpload = () => {
    navigate(`/board/upload`);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-6 md:px-18 lg:px-24">
      <CategoryBar value={categoryId} onChange={setCategoryId} />
      <div className="mt-8 mb-4 flex items-center justify-between">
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

        {!loading && !errorMsg && filteredPosts.length === 0 && (
          <div className="py-20 text-center text-sm text-grayscale-dark/60">
            아직 올라온 게시글이 없어요. 게시글을 작성해보세요!
          </div>
        )}

        {!loading && !errorMsg && filteredPosts.length > 0 && (
          <div className="grid gap-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            {filteredPosts.map((post) => (
              <BoardPostCard key={post.id} post={post} onClick={handleClick} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
