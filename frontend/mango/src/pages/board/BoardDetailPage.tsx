import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import VotePanel from "../../components/board/VotePanel";
import CommentPanel, {
  type Comment as CommentType,
} from "../../components/board/CommentPanel";
import ArrowButton from "../../components/buttons/ArrowButton";

type BoardType = "buy" | "bye";

type BoardDetailProps = {
  type: BoardType;
};

type ImageCarouselProps = {
  urls: string[];
  className?: string;
  rounded?: boolean;
};

type PostDetail = {
  id: string | number;
  authorId: string | number;
  title: string;
  imageUrls: string[];
  description: string;
  author: { nickname: string; avatarUrl?: string };
  createdAt: string;
  body: string;
};

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

export default function BoardDetailPage({ type }: BoardDetailProps) {
  const { postId } = useParams();
  const me = { id: 123, nickname: "서영" };

  const post: PostDetail = useMemo(
    () => ({
      id: postId ?? "0",
      authorId: 1,
      title: type === "buy" ? "이거 살까 말까" : "이거 버릴까 말까",
      imageUrls: [
        asset("images/dummy.jpg"),
        asset("images/dummy2.jpg"),
        asset("images/dummy3.jpg"),
      ],
      description: "상세 정보 영역입니다.",
      author: {
        nickname: "닉네임이름",
        avatarUrl: asset("icons/user/defaultProfile.svg"),
      },
      createdAt: new Date().toISOString(),
      body: "아니 내가 이거 살지 진짜 고민을 많이 했는데 주변에서는 사지 말래 ㅠ \n솔직히 이쁘잖아!!",
    }),
    [postId, type],
  );

  const [voteCounts, setVoteCounts] = useState({ pros: 23, cons: 17 });

  const [comments, setComments] = useState<CommentType[]>([
    {
      id: 1,
      user: { id: 1, nickname: "닉네임 이거 탐난다" },
      content: "물욕최고조 나였으면 이거 산다",
      createdAt: new Date().toISOString(),
      likesTotalCount: 2,
      likedByMe: false,
      parentId: null,
    },
    {
      id: 2,
      user: { id: 2, nickname: "닉네임 ㅇㅇㅇ" },
      content: "이거 사도 됨. 지금이 타이밍",
      createdAt: new Date().toISOString(),
      likesTotalCount: 0,
      likedByMe: false,
      parentId: null,
    },
    {
      id: 3,
      user: { id: 3, nickname: "대댓글러" },
      content: "동의함 ㅋㅋ",
      createdAt: new Date().toISOString(),
      likesTotalCount: 1,
      likedByMe: true,
      parentId: 1,
    },
    {
      id: 4,
      user: { id: 4, nickname: "대댓글러2" },
      content: "난 반대..",
      createdAt: new Date().toISOString(),
      likesTotalCount: 0,
      likedByMe: false,
      parentId: 1,
    },
  ]);

  const handleVote = async (variant: "pros" | "cons") => {
    setVoteCounts((prev) =>
      variant === "pros"
        ? { pros: prev.pros + 1, cons: prev.cons }
        : { pros: prev.pros, cons: prev.cons + 1 },
    );
    return { counts: voteCounts };
  };

  const handleCreateComment = async ({
    content,
    parentId,
  }: {
    content: string;
    parentId: CommentType["id"] | null;
  }) => {
    const newComment: CommentType = {
      id: Math.random().toString(36).slice(2),
      user: { id: me.id, nickname: me.nickname },
      content,
      createdAt: new Date().toISOString(),
      likesTotalCount: 0,
      likedByMe: false,
      parentId,
    };
    setComments((prev) => [newComment, ...prev]);
  };

  const handleToggleLike = async (
    commentId: CommentType["id"],
    next: boolean,
  ) => {
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              likedByMe: next,
              likesTotalCount: Math.max(0, c.likesTotalCount + (next ? 1 : -1)),
            }
          : c,
      ),
    );
  };

  const handleUpdateComment = async ({
    commentId,
    content,
  }: {
    commentId: CommentType["id"];
    content: string;
  }) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, content } : c)),
    );
  };

  const handleDeleteComment = async (commentId: CommentType["id"]) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const cardBase = "bg-white";

  const renderCommentPanel = () => (
    <CommentPanel
      comments={comments}
      me={me}
      postAuthorId={post.authorId}
      onCreate={handleCreateComment}
      onToggleLike={handleToggleLike}
      onUpdate={handleUpdateComment}
      onDelete={handleDeleteComment}
    />
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 md:px-8 lg:px-10">
      {/* Desktop */}
      <div className="hidden md:grid grid-cols-[6fr_5fr] gap-8 py-10">
        <section className="min-w-0 space-y-6">
          <div className={`${cardBase}`}>
            <div className="relative h-100 w-100 bg-grayscale-light/30">
              <ImageCarousel urls={post.imageUrls} className="h-100 w-100" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-black/5" />
            </div>
          </div>

          <div className={`${cardBase} rounded-lg text-left`}>
            <div className="text-xl font-extrabold text-grayscale-dark">
              {post.title}
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm font-medium text-grayscale-dark/60">
              <img
                src={
                  post.author.avatarUrl ??
                  asset("icons/user/defaultProfile.svg")
                }
                onError={(e) =>
                  (e.currentTarget.src = asset("icons/user/defaultProfile.svg"))
                }
                alt=""
                className="h-6 w-6 rounded-full object-cover"
                draggable={false}
              />
              <span className="font-bold text-grayscale-dark/80">
                {post.author.nickname}
              </span>
              <span className="text-grayscale-dark/30">·</span>
              <span>{new Date(post.createdAt).toLocaleString()}</span>
            </div>

            <div className="mt-6 space-y-3">
              <div className="text-sm font-extrabold text-grayscale-dark">
                내용
              </div>
              <pre className="whitespace-pre-wrap text-sm font-medium leading-6 text-grayscale-dark/80">
                {post.body}
              </pre>
            </div>
          </div>
        </section>

        <aside className="sticky top-24 h-[calc(100vh-96px)]">
          <div className="flex h-full min-h-0 flex-col gap-5">
            <div className={`${cardBase} rounded-lg`}>
              <VotePanel
                postId={post.id}
                initialVote={null}
                initialCounts={voteCounts}
                onVote={handleVote}
                allowUnvote
              />
            </div>
            <div className={`${cardBase} flex-1 min-h-0 rounded-lg`}>
              {renderCommentPanel()}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile */}
      <div className="md:hidden py-6 space-y-5">
        <div className={`${cardBase} rounded-lg`}>
          <div className="relative h-80 w-full bg-grayscale-light/30">
            <ImageCarousel
              urls={post.imageUrls}
              className="h-80 w-full"
              rounded
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-black/5" />
          </div>
        </div>

        <div className={`${cardBase} rounded-lg`}>
          <div className="p-2">
            <VotePanel
              postId={post.id}
              initialVote={null}
              initialCounts={voteCounts}
              onVote={handleVote}
              allowUnvote
            />
          </div>
        </div>

        <MobileTabs
          post={post}
          comments={comments}
          cardBase={cardBase}
          renderCommentPanel={renderCommentPanel}
        />
      </div>
    </div>
  );
}

/* ================== MobileTabs ================== */

function MobileTabs({
  post,
  comments,
  cardBase,
  renderCommentPanel,
}: {
  post: PostDetail;
  comments: CommentType[];
  cardBase: string;
  renderCommentPanel: () => React.ReactNode;
}) {
  const [tab, setTab] = useState<"detail" | "comment">("detail");

  const topLevelCount = useMemo(
    () => comments.filter((c) => c.parentId === null).length,
    [comments],
  );

  const tabBase = "flex-1 py-3 text-sm font-extrabold transition";
  const active = "bg-white text-grayscale-dark";
  const inactive = "bg-grayscale-light/40 text-grayscale-dark/60";

  return (
    <div className={`${cardBase} overflow-hidden rounded-lg`}>
      <div className="grid grid-cols-2 bg-grayscale-light/30">
        <button
          type="button"
          onClick={() => setTab("detail")}
          className={[tabBase, tab === "detail" ? active : inactive].join(" ")}
        >
          상세 정보
        </button>
        <button
          type="button"
          onClick={() => setTab("comment")}
          className={[tabBase, tab === "comment" ? active : inactive].join(" ")}
        >
          댓글 {topLevelCount}개
        </button>
      </div>

      {tab === "detail" ? (
        <div className="p-6 text-left">
          <div className="text-lg font-extrabold text-grayscale-dark">
            {post.title}
          </div>

          <div className="mt-2 flex items-center gap-2 text-sm font-medium text-grayscale-dark/60">
            <img
              src={
                post.author.avatarUrl ??
                `${import.meta.env.BASE_URL}icons/user/defaultProfile.svg`
              }
              onError={(e) =>
                (e.currentTarget.src = `${import.meta.env.BASE_URL}icons/user/defaultProfile.svg`)
              }
              alt=""
              className="h-6 w-6 rounded-full object-cover"
              draggable={false}
            />
            <span className="font-bold text-grayscale-dark/80">
              {post.author.nickname}
            </span>
            <span className="text-grayscale-dark/30">·</span>
            <span>{new Date(post.createdAt).toLocaleString()}</span>
          </div>

          <div className="mt-5 text-sm font-extrabold text-grayscale-dark">
            내용
          </div>
          <pre className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6 text-grayscale-dark/80">
            {post.body}
          </pre>
        </div>
      ) : (
        <div className="max-h-[70vh] overflow-auto">{renderCommentPanel()}</div>
      )}
    </div>
  );
}

/* ================== ImageCarousel ================== */

function ImageCarousel({
  urls,
  className = "",
  rounded = false,
}: ImageCarouselProps) {
  const images = urls.length
    ? urls
    : [`${import.meta.env.BASE_URL}images/dummy.jpg`];
  const [index, setIndex] = useState(0);

  return (
    <div className={["relative", className].join(" ")}>
      <div
        className={[
          "overflow-hidden bg-grayscale-light/30",
          rounded ? "rounded-lg" : "",
        ].join(" ")}
      >
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <div key={i} className="h-full w-full shrink-0">
              <img
                src={src}
                alt={`image-${i}`}
                className="h-full w-full object-cover"
                draggable={false}
                onError={(e) =>
                  (e.currentTarget.src = `${import.meta.env.BASE_URL}images/dummy.jpg`)
                }
              />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <>
          <ArrowButton
            dir="left"
            onClick={() =>
              setIndex((i) => (i - 1 + images.length) % images.length)
            }
            variant="floating"
            ariaLabel="이전 이미지"
            inset
          />
          <ArrowButton
            dir="right"
            onClick={() => setIndex((i) => (i + 1) % images.length)}
            variant="floating"
            ariaLabel="다음 이미지"
            inset
          />
        </>
      )}

      {images.length > 1 && (
        <div className="pointer-events-none absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <span
              key={i}
              className={[
                "h-1.5 w-1.5 rounded-full",
                i === index ? "bg-white" : "bg-white/40",
              ].join(" ")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
