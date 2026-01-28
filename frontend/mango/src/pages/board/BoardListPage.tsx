import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import BoardPostCard, {
  type CommunityPost,
} from "../../components/board/BoardPostCard";

type BoardType = "buy" | "bye";
type SortKey = "latest" | "popular";

type Props = { type: BoardType };

// 업로드에서 넘어오는 state 타입(임시)
type NavState = {
  newPost?: CommunityPost;
};

const DUMMY_POSTS: CommunityPost[] = [
  {
    id: 1,
    title: "이거진짜 고민돼요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-25T10:30:00",
    view_count: 120,
  },
  {
    id: 2,
    title: "저는 아직 잘 모르겠어요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-25T12:45:00",
    view_count: 540,
  },
  {
    id: 3,
    title: "어떻게 하면 좋을까요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-23T10:30:00",
    view_count: 150,
  },
  {
    id: 4,
    title: "다마고치 귀엽죠",
    img: "/images/dummy.jpg",
    created_at: "2026-01-24T15:30:00",
    view_count: 10,
  },
  {
    id: 5,
    title: "제 강아지가 좋아하던 인형입니다.",
    img: "/images/dummy.jpg",
    created_at: "2026-01-24T8:30:00",
    view_count: 300,
  },
  {
    id: 6,
    title: "이거 어때요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-25T11:30:00",
    view_count: 180,
  },
  {
    id: 7,
    title: "솔직히 좀 아닌가",
    img: "/images/dummy.jpg",
    created_at: "2026-01-23T19:30:00",
    view_count: 230,
  },
  {
    id: 8,
    title: "현명한 도움 구합니다",
    img: "/images/dummy.jpg",
    created_at: "2026-01-25T7:30:00",
    view_count: 60,
  },
  {
    id: 9,
    title: "이거 좀 괜찮지 않나요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-25T13:30:00",
    view_count: 75,
  },
  {
    id: 10,
    title: "엄마가 잔소리해요",
    img: "/images/dummy.jpg",
    created_at: "2026-01-24T14:30:00",
    view_count: 250,
  },
];

export default function BoardListPage({ type }: Props) {
  const navigate = useNavigate();
  const location = useLocation();

  const [sort, setSort] = useState<SortKey>("latest");

  // ✅ posts를 state로 관리해야 추가가 반영됨
  const [posts, setPosts] = useState<CommunityPost[]>(DUMMY_POSTS);

  // ✅ 업로드에서 넘어온 새 글을 리스트에 반영
  useEffect(() => {
    const state = location.state as NavState | null;
    const newPost = state?.newPost;
    if (!newPost) return;

    setPosts((prev) => {
      // 중복 방지(뒤로가기/리렌더 등)
      if (prev.some((p) => p.id === newPost.id)) return prev;
      return [newPost, ...prev];
    });

    // ✅ location.state를 비워서 새로고침/뒤로가기 때 또 추가되는 것 방지
    window.history.replaceState({}, document.title);
  }, [location.state]);

  const sortedPosts = useMemo(() => {
    const copy = [...posts];
    if (sort === "latest") {
      copy.sort(
        (a, b) =>
          new Date(b.created_at ?? 0).getTime() -
          new Date(a.created_at ?? 0).getTime(),
      );
    } else {
      copy.sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0));
    }
    return copy;
  }, [posts, sort]);

  const handleClick = (post: CommunityPost) => {
    navigate(`/board/${type}/${post.id}`);
  };

  const goUpload = () => {
    navigate(`/board/upload`);
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-6 md:px-18 lg:px-24">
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

        <button
          type="button"
          onClick={goUpload}
          className="rounded-full text-primary-accent px-4 py-2 text-sm font-extrabold"
        >
          글쓰기
        </button>
      </div>

      <section>
        <div className="grid gap-6 grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {sortedPosts.map((post) => (
            <BoardPostCard key={post.id} post={post} onClick={handleClick} />
          ))}
        </div>
      </section>
    </main>
  );
}
