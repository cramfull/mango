// src/pages/board/BoardDetailPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBoardDetail } from "../../service/core/boards/getBoardDetail";
import deleteBoard from "../../service/core/boards/deleteBoard";
import BoardDetailHeader from "../../components/board/BoardDetailHeader";
import VotePanel, { type VoteVariant } from "../../components/board/VotePanel";

import {
  createBoardVote,
  updateBoardVote,
  deleteBoardVote,
  toVoteCounts,
} from "../../service/core/boards/fetchVote";
import {
  getBoardComments,
} from "../../service/core/comments/fetchBoardComments";
import { getCommentReplies } from "../../service/core/comments/fetchCommentReplies";
import { createComment } from "../../service/core/comments/createComment";
import { updateComment } from "../../service/core/comments/updateComment";
import { deleteComment } from "../../service/core/comments/deleteComment";
import { likeComment, unlikeComment } from "../../service/core/comments/likeComment";

import CommentPanel, {
  type Comment as CommentType,
} from "../../components/board/CommentPanel";
import ArrowButton from "../../components/buttons/ArrowButton";

type BoardType = "BUY" | "BYE";

type PostMedia = {
  mediaId: number;
  url: string;
  type: "IMAGE" | "VIDEO";
};

type PostDetail = {
  id: string | number;
  authorId: string | number;
  title: string;
  media: PostMedia[];
  category?: { id: number; name: string } | null;
  author: { nickname: string; avatarUrl: string }; // ✅ string으로 고정
  createdAt: string;
  body: string;
  type: BoardType;
  isOwner: boolean;
};

// 백엔드 myChoice -> 프론트 VoteVariant
type BackendChoice = boolean | null | undefined;

const toVoteVariant = (choice: BackendChoice): VoteVariant | null => {
  if (choice === true) return "pros";
  if (choice === false) return "cons";
  return null;
};

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

const normalizeUrl = (u?: string | null) => {
  if (!u) return "";
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
};

export default function BoardDetailPage() {
  const navigate = useNavigate();
  const { boardId } = useParams();

  // TODO: 실제 로그인 유저로 교체
  const me = { id: 1, nickname: "서영" };

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [myVote, setMyVote] = useState<VoteVariant | null>(null);
  const [voteCounts, setVoteCounts] = useState<{ pros: number; cons: number }>({
    pros: 0,
    cons: 0,
  });

  // 더미 댓글 제거됨 -> 빈 배열 초기화는 위에서 함
  // const [comments, setComments] = useState<CommentType[]>(...);

  useEffect(() => {
    if (!boardId) return;

    let alive = true;

    const run = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        const res = await getBoardDetail(boardId);
        if (!alive) return;

        const d = res?.data;

        const mapped: PostDetail = {
          id: d.boardId,
          authorId: d.writer?.userId,
          title: d.title,
          media: (d.media?.contents ?? [])
            .map((m: any) => {
              // VIDEO 타입이면 mediaUrl 우선, 아니면(IMAGE) thumbnailUrl(또는 mediaUrl) 우선
              // (backend가 이미지를 thumbnailUrl에 줄 수도 있고 mediaUrl에 줄 수도 있다고 가정)
              const rawUrl =
                m.type === "VIDEO"
                  ? m.mediaUrl || m.thumbnailUrl
                  : m.thumbnailUrl || m.mediaUrl;

              const url = normalizeUrl(rawUrl);
              if (!m.mediaId || !url) return null;

              return {
                mediaId: m.mediaId,
                url,
                type: m.type === "VIDEO" ? "VIDEO" : "IMAGE",
              } as PostMedia;
            })
            .filter(Boolean) as PostMedia[],
          category: d.category
            ? { id: d.category.id, name: d.category.name }
            : null,
          author: {
            nickname: d.writer?.nickname ?? "알 수 없음",
            avatarUrl:
              normalizeUrl(d.writer?.profileImage) ||
              asset("icons/user/defaultProfile.svg"),
          },
          createdAt: d.createdAt,
          body: d.content ?? "",
          type: d.type,
          isOwner: !!d.isOwner,
        };

        setPost(mapped);

        setVoteCounts({
          pros: d.vote?.agreeCount ?? 0,
          cons: d.vote?.disagreeCount ?? 0,
        });

        setMyVote(toVoteVariant(d.vote?.myChoice ?? null));
      } catch (e: any) {
        if (!alive) return;
        const serverMsg = e?.response?.data?.message;
        setErrorMsg(serverMsg ?? e?.message ?? "상세를 불러오지 못했어.");
        setPost(null);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    };

    run();

    return () => {
      alive = false;
    };
  }, [boardId]);

  const handleDelete = async () => {
    if (!boardId || !post) return;

    const ok = window.confirm("게시글을 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await deleteBoard(boardId);
      navigate(post.type === "BUY" ? "/board/buy" : "/board/bye", {
        replace: true,
      });
    } catch {
      alert("삭제에 실패했습니다.");
    }
  };

  // VotePanel이 meta(action/from/to)를 주는 형태로 맞춤
  const handleVote = useCallback(
    async (meta: {
      action: "vote" | "switch" | "unvote";
      from: VoteVariant | null;
      to: VoteVariant | null;
    }) => {
      if (!boardId) return;

      // UI 즉시 반영
      setMyVote(meta.to);

      let data;
      if (meta.action === "vote") {
        data = await createBoardVote(boardId, meta.to === "pros");
      } else if (meta.action === "switch") {
        data = await updateBoardVote(boardId, meta.to === "pros");
      } else {
        data = await deleteBoardVote(boardId);
      }

      const nextCounts = toVoteCounts(data);
      setVoteCounts(nextCounts);
    },
    [boardId],
  );

  // ===== 댓글 로직 =====
  const [comments, setComments] = useState<CommentType[]>([]);
  const [commentSort, setCommentSort] = useState<"latest" | "popular">("latest");

  const fetchComments = async (sort = commentSort) => {
    if (!boardId) return;
    try {
      const res = await getBoardComments(boardId, sort);
      console.log("Flux: fetchComments res (Check isLiked & repCount)", res);
      // API 응답 매핑
      const mapped: CommentType[] = res.contents.map((c) => ({
        id: c.commentId,
        user: { id: c.writer.userId, nickname: c.writer.nickname },
        content: c.content,
        createdAt: c.createdAt,
        likesTotalCount: c.likeCount,
        likedByMe: c.isLiked,
        parentId: null, // 1차 댓글
        replyCount: c.replyCount,
      }));
      setComments(mapped);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [boardId, commentSort]);

  const handleSortChange = (sort: "latest" | "popular") => {
    setCommentSort(sort);
  };

  const handleCreateComment = async ({
    content,
    parentId,
  }: {
    content: string;
    parentId: CommentType["id"] | null;
  }) => {
    if (!boardId) return;
    await createComment({ boardId, parentId: parentId ?? null, content });
    // 목록 갱신 (단순화를 위해 전체 리로드, 추후 최적화 가능)
    // 대댓글 작성 시에는 해당 부모의 답글만 리로드하거나 전체 리로드
    // 여기선 일단 심플하게 기존 fetchComments 로직 사용 (대댓글은 다시 펼쳐야 보일 수 있음. UX 개선 필요시 로직 추가)
    
    if (parentId) {
      // 대댓글 작성 시: 답글만 다시 불러오기 (화면 깜빡임 방지)
      await handleLoadReplies(parentId);
    } else {
      // 1차 댓글 작성 시: 전체 다시 불러오기
      await fetchComments();
    }
  };

  const handleToggleLike = async (
    commentId: CommentType["id"],
    next: boolean,
  ) => {
    try {
      if (next) {
        await likeComment(commentId);
      } else {
        await unlikeComment(commentId);
      }
      // 로컬 상태 업데이트
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                likedByMe: next,
                likesTotalCount: Math.max(
                  0,
                  c.likesTotalCount + (next ? 1 : -1),
                ),
              }
            : c,
        ),
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateComment = async ({
    commentId,
    content,
  }: {
    commentId: CommentType["id"];
    content: string;
  }) => {
    await updateComment(commentId, { content });
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, content } : c)),
    );
  };

  const handleDeleteComment = async (commentId: CommentType["id"]) => {
    if (!window.confirm("댓글을 삭제하시겠습니까?")) return;
    await deleteComment(commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleLoadReplies = async (parentId: CommentType["id"]) => {
    try {
      const res = await getCommentReplies(parentId);
      console.log("Flux: getCommentReplies res (Check writer object)", res);
      
      const newReplies: CommentType[] = res.contents.map((c: any) => ({
        id: c.commentId,
        user: {
          id: c.writer.userId,
          nickname: c.writer.nickname,
        },
        content: c.content,
        createdAt: c.createdAt,
        likesTotalCount: c.likeCount,
        likedByMe: c.isLiked,
        parentId: parentId,
        replyCount: 0,
      }));

      setComments((prev) => {
        // 기존에 있던 해당 부모의 대댓글들은 제거하고 새로 받아온 걸로 교체 (중복 방지)
        const filtered = prev.filter((c) => c.parentId !== parentId);
        return [...filtered, ...newReplies];
      });
    } catch (e) {
      console.error(e);
    }
  };

  const renderCommentPanel = () => (
    <CommentPanel
      comments={comments}
      me={me}
      postAuthorId={post?.authorId ?? -1}
      onCreate={handleCreateComment}
      onToggleLike={handleToggleLike}
      onUpdate={handleUpdateComment}
      onDelete={handleDeleteComment}
      onLoadReplies={handleLoadReplies}
      onSortChange={handleSortChange}
    />
  );

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8 lg:px-10 py-16 text-center text-sm text-grayscale-dark/60">
        불러오는 중...
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8 lg:px-10 py-16 text-center text-sm text-red-500">
        {errorMsg}
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 md:px-8 lg:px-10 py-16 text-center text-sm text-grayscale-dark/60">
        삭제됐거나 존재하지 않는 게시글이야.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 md:px-8 lg:px-10">
      {/* Desktop */}
      <div className="hidden md:grid grid-cols-[6fr_5fr] gap-8 py-10">
        {/* LEFT */}
        <section className="min-w-0 space-y-6">
          <div className="bg-white">
            <div className="relative w-full aspect-square bg-black">
              <MediaCarousel media={post.media} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-black/5" />
            </div>
          </div>

          <div className="bg-white rounded-lg text-left p-6">
            <BoardDetailHeader
              title={post.title}
              categoryName={post.category?.name}
              authorNickname={post.author.nickname}
              avatarUrl={post.author.avatarUrl}
              createdAt={post.createdAt}
              isOwner={post.isOwner}
              onEdit={() =>
                navigate(`/board/upload?mode=edit&boardId=${post.id}`)
              }
              onDelete={handleDelete}
            />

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

        {/* RIGHT */}
        <aside className="sticky top-24 h-[calc(100vh-96px)]">
          <div className="flex h-full min-h-0 flex-col gap-5">
            <div className="bg-white rounded-lg">
              <VotePanel
                vote={myVote}
                counts={voteCounts}
                onVote={handleVote}
                allowUnvote
              />
            </div>
            <div className="bg-white flex-1 min-h-0 rounded-lg">
              {renderCommentPanel()}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile */}
      <div className="md:hidden py-6 space-y-5">
        <div className="bg-white rounded-lg overflow-hidden">
          <div className="relative w-full aspect-square bg-black">
            <MediaCarousel
              media={post.media}
              className="absolute inset-0"
              rounded
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-black/5" />
          </div>
        </div>

        <div className="bg-white rounded-lg">
          <div className="p-2">
            <VotePanel
              vote={myVote}
              counts={voteCounts}
              onVote={handleVote}
              allowUnvote
            />
          </div>
        </div>

        <MobileTabs
          post={post}
          comments={comments}
          cardBase="bg-white"
          renderCommentPanel={renderCommentPanel}
          onEdit={() => navigate(`/board/upload?mode=edit&boardId=${post.id}`)}
          onDelete={handleDelete}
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
  onEdit,
  onDelete,
}: {
  post: PostDetail;
  comments: CommentType[];
  cardBase: string;
  renderCommentPanel: () => React.ReactNode;
  onEdit: () => void;
  onDelete: () => void;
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
          <BoardDetailHeader
            title={post.title}
            categoryName={post.category?.name}
            authorNickname={post.author.nickname}
            avatarUrl={post.author.avatarUrl}
            createdAt={post.createdAt}
            isOwner={post.isOwner}
            onEdit={onEdit}
            onDelete={onDelete}
          />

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

/* ================== MediaCarousel ================== */

function MediaCarousel({
  media,
  className = "",
  rounded = false,
}: {
  media: { url: string; type: "IMAGE" | "VIDEO" }[];
  className?: string;
  rounded?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [items, setItems] = useState(media);

  useEffect(() => {
    setItems(media);
    setIndex(0);
  }, [media]);

  if (!items.length) {
    return (
      <div
        className={[
          "aspect-square w-full flex items-center justify-center bg-gray-100",
          rounded ? "rounded-lg" : "",
          className,
        ].join(" ")}
      >
        <img
          src="/mango.svg"
          alt="기본 이미지"
          className="h-1/2 w-1/2 opacity-50 object-contain grayscale"
        />
      </div>
    );
  }

  const safeIndex = Math.min(index, items.length - 1);

  return (
    <div className={["relative", className].join(" ")}>
      <div
        className={[
          "aspect-square w-full overflow-hidden bg-black",
          rounded ? "rounded-lg" : "",
        ].join(" ")}
      >
        <div
          className="flex h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {items.map((m, i) => (
            <div
              key={`${m.url}-${i}`}
              className="h-full w-full shrink-0 bg-black"
            >
              {m.type === "VIDEO" ? (
                <video
                  src={m.url}
                  className="h-full w-full object-contain"
                  controls
                  playsInline
                  autoPlay
                  loop
                  ref={(v) => {
                    if (v && !v.dataset.initialized) {
                      v.muted = true;
                      v.dataset.initialized = "true";
                      v.play().catch(() => {});
                    }
                  }}
                  preload="metadata"
                />
              ) : (
                <img
                  src={m.url}
                  alt={`media-${i}`}
                  className="h-full w-full object-contain"
                  draggable={false}
                  onError={() => {
                    setItems((prev) => prev.filter((x) => x.url !== m.url));
                    setIndex((cur) =>
                      Math.max(0, Math.min(cur, items.length - 2)),
                    );
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {items.length > 1 && (
        <>
          <ArrowButton
            dir="left"
            onClick={() =>
              setIndex((i) => (i - 1 + items.length) % items.length)
            }
            variant="floating"
            ariaLabel="이전 미디어"
            inset
          />
          <ArrowButton
            dir="right"
            onClick={() => setIndex((i) => (i + 1) % items.length)}
            variant="floating"
            ariaLabel="다음 미디어"
            inset
          />
        </>
      )}

      {items.length > 1 && (
        <div className="pointer-events-none absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
          {items.map((_, i) => (
            <span
              key={i}
              className={[
                "h-1.5 w-1.5 rounded-full",
                i === safeIndex ? "bg-white" : "bg-white/40",
              ].join(" ")}
            />
          ))}
        </div>
      )}
    </div>
  );
}
