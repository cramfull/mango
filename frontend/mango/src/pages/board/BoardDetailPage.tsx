// src/pages/board/BoardDetailPage.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../components/buttons/Button";
import { useNavigate, useParams } from "react-router-dom";
import useAuthStore from "../../store/auth/useAuthStore";
import { jwtDecode } from "jwt-decode";
import { getBoardDetail } from "../../service/core/boards/getBoardDetail";
import deleteBoard from "../../service/core/boards/deleteBoard";
import BoardDetailHeader from "../../components/board/BoardDetailHeader";
import VotePanel, { type VoteVariant } from "../../components/board/VotePanel";
import { safeAlert } from "../../utils/errorUtils";

import {
  createBoardVote,
  updateBoardVote,
  deleteBoardVote,
  toVoteCounts,
} from "../../service/core/boards/fetchVote";
import {
  getBoardComments,
} from "../../service/core/comments/fetchBoardComments";
import { getBoardCommentCount } from "../../service/core/comments/fetchCommentCount";
import { getCommentReplies } from "../../service/core/comments/fetchCommentReplies";
import { createComment } from "../../service/core/comments/createComment";
import { updateComment } from "../../service/core/comments/updateComment";
import { deleteComment } from "../../service/core/comments/deleteComment";
import { likeComment, unlikeComment } from "../../service/core/comments/likeComment";

import CommentPanel, {
  type Comment as CommentType,
} from "../../components/board/CommentPanel";
import ImageCarousel from "../../components/carousel/ImageCarousel";
import type { MediaResType } from "../../type/media/mediaType";
import { normalizeUrl } from "../../utils/urlUtils";
import useBoardStore from "../../store/board/useBoardStore";

type BoardType = "BUY" | "BYE";

type PostDetail = {
  id: string | number;
  authorId: string | number;
  title: string;
  media: MediaResType[];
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

export default function BoardDetailPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { boardId } = useParams();

  const { accessToken } = useAuthStore();

  const userId = useMemo(() => {
    if (!accessToken) return null;
    try {
      // 토큰 payload 확인용 로그 (디버깅 후 제거 권장)
      // const decoded = jwtDecode<any>(accessToken);
      // console.log("Flux: decoded token", decoded);
      return jwtDecode<{ userId: number }>(accessToken).userId;
    } catch {
      return null;
    }
  }, [accessToken]);

  const me = useMemo(() => ({
    id: userId ?? -1,
    nickname: "나"
  }), [userId]);

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [myVote, setMyVote] = useState<VoteVariant | null>(null);
  const [voteCounts, setVoteCounts] = useState<{ pros: number; cons: number }>({
    pros: 0,
    cons: 0,
  });

  const { setActiveType } = useBoardStore();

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
              // ImageCarousel에 맞게 매핑
              // 원본 로직 유지하되 필드명 변경 (url -> mediaUrl)
              const rawUrl =
                m.type === "VIDEO"
                  ? m.mediaUrl || m.thumbnailUrl
                  : m.thumbnailUrl || m.mediaUrl;

              // mediaId가 없으면 스킵 (최소 조건)
              if (!m.mediaId) return null;

              // url이 없으면 null 대신 빈 문자열 -> ImageCarousel에서 Processing 처리 인식
              return {
                mediaId: m.mediaId,
                mediaUrl: rawUrl || "",
                thumbnailUrl: m.thumbnailUrl || "",
                type: m.type === "VIDEO" ? "VIDEO" : "IMAGE",
              } as MediaResType;
            })
            .filter((m: MediaResType | null): m is MediaResType => !!m),
          category: d.category
            ? { id: d.category.id, name: d.category.name }
            : null,
          author: {
            nickname: d.writer?.nickname ?? "알 수 없음",
            avatarUrl: d.writer?.profileImage
              ? normalizeUrl(d.writer.profileImage)
              : asset("icons/user/defaultProfile.svg"),
          },
          createdAt: d.createdAt,
          body: d.content ?? "",
          type: d.type,
          isOwner: !!d.isOwner,
        };

        setPost(mapped);

        // 헤더 강조를 위한 Store 업데이트
        setActiveType(d.type);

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
      setActiveType(null); // 언마운트 시 초기화
    };
  }, [boardId, setActiveType]);

  const handleDelete = async () => {
    if (!boardId || !post) return;

    const ok = window.confirm("게시글을 삭제하시겠습니까?");
    if (!ok) return;

    try {
      await deleteBoard(boardId);
      navigate(post.type === "BUY" ? "/board/buy" : "/board/bye", {
        replace: true,
      });
    } catch (error: any) {
      console.error("삭제 실패", error);
      const serverMessage = error.response?.data?.message;
      safeAlert(serverMessage, "삭제에 실패했습니다.");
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
      try {
        if (meta.action === "vote") {
          data = await createBoardVote(boardId, meta.to === "pros");
        } else if (meta.action === "switch") {
          data = await updateBoardVote(boardId, meta.to === "pros");
        } else {
          data = await deleteBoardVote(boardId);
        }
      } catch (err: any) {
        console.error(err);
        const serverMessage = err.response?.data?.message;
        if (serverMessage) {
          safeAlert(serverMessage);
          // 에러 발생 시 UI 롤백
          setMyVote(meta.from);
        }
        return; // 에러 발생 시 이후 로직 실행 중단
      }

      const nextCounts = toVoteCounts(data);
      setVoteCounts(nextCounts);

      // 캐시 동기화
      queryClient.setQueryData(["snapList", useAuthStore.getState().userType], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page: any) => ({
            ...page,
            contents: page.contents.map((c: any) => {
              if (c.type === "BOARD" && String(c.content.boardId) === String(boardId)) {
                return {
                  ...c,
                  content: {
                    ...c.content,
                    vote: {
                      ...c.content.vote,
                      agreeCount: data?.agreeCount ?? nextCounts.pros,
                      disagreeCount: data?.disagreeCount ?? nextCounts.cons,
                      totalCount: data?.totalCount ?? (nextCounts.pros + nextCounts.cons),
                      myChoice: meta.to === null ? null : (meta.to === "pros")
                    }
                  }
                };
              }
              return c;
            })
          }))
        };
      });
    },
    [boardId, queryClient],
  );

  // ===== 댓글 로직 =====
  const [comments, setComments] = useState<CommentType[]>([]);
  const [totalCommentCount, setTotalCommentCount] = useState(0);
  const [commentSort, setCommentSort] = useState<"latest" | "popular">("latest");

  const [cursor, setCursor] = useState<{
    nextId: number | null;
    nextValue: string | number | null;
    hasNext: boolean;
  }>({ nextId: null, nextValue: null, hasNext: false });
  const [loadingComments, setLoadingComments] = useState(false);

  const fetchCount = async () => {
    if (!boardId) return;
    try {
      const res = await getBoardCommentCount(boardId);
      setTotalCommentCount(res.count);
    } catch (e) {
      console.error(e);
    }
  };

  const loadComments = async (init = false) => {
    if (!boardId) return;
    if (!init && !cursor.hasNext) return;
    if (loadingComments) return;

    setLoadingComments(true);
    try {
      // 초기화(init)면 null, 아니면 현재 커서 사용
      const curId = init ? null : cursor.nextId;
      const curVal = init ? null : cursor.nextValue;

      const res = await getBoardComments(boardId, commentSort, curId, curVal);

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

      if (init) {
        setComments(mapped);
      } else {
        // 기존 목록에 추가 (중복 방지 로직이 필요하다면 추가, 여기선 단순 concat)
        setComments((prev) => [...prev, ...mapped]);
      }

      setCursor({
        nextId: res.cursor.nextCursorId,
        nextValue: res.cursor.nextCursorValue,
        hasNext: res.cursor.hasNext,
      });
    } catch (err: any) {
      console.error(err);
      // 초기화 로딩 시에는 경고창을 띄우지 않음 (메인 UI 에러 메시지로 대체)
      if (!init) {
        const serverMessage = err.response?.data?.message;
        safeAlert(serverMessage, "댓글을 불러오는데 실패했습니다.");
      }
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    // 정렬이나 게시글 ID 바뀌면 초기화 로드
    loadComments(true);
    fetchCount();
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
      await fetchCount();

      // 부모 댓글의 replyCount 증가 (낙관적 업데이트)
      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? { ...c, replyCount: (c.replyCount ?? 0) + 1 }
            : c
        )
      );
    } else {
      // 1차 댓글 작성 시: 전체 다시 불러오기 (초기화)
      await loadComments(true);
      await fetchCount();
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
    setComments((prev) => {
      const target = prev.find((c) => c.id === commentId);
      if (target?.parentId) {
        // 대댓글 삭제 시 부모의 replyCount 감소 (낙관적 업데이트)
        return prev
          .map((c) =>
            c.id === target.parentId
              ? { ...c, replyCount: Math.max(0, (c.replyCount ?? 0) - 1) }
              : c
          )
          .filter((c) => c.id !== commentId);
      }
      return prev.filter((c) => c.id !== commentId);
    });
    await fetchCount();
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
      totalCount={totalCommentCount}
      me={me}
      postAuthorId={post?.authorId ?? -1}
      onCreate={handleCreateComment}
      onToggleLike={handleToggleLike}
      onUpdate={handleUpdateComment}
      onDelete={handleDeleteComment}
      onLoadReplies={handleLoadReplies}
      onSortChange={handleSortChange}
      onLoadMore={() => loadComments(false)}
      hasNext={cursor.hasNext}
    />
  );

  if (loading) {
    return <div className="py-20 text-center">불러오는 중...</div>;
  }

  if (errorMsg || !post) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 px-4">
        <div className="text-xl font-bold text-grayscale-dark text-center">
          존재하지 않거나 삭제된 게시글입니다.
        </div>
        <Button
          onClick={() => navigate("/board/buy")}
          variant="primary"
          className="w-fit! px-6"
        >
          목록으로 돌아가기
        </Button>
      </div>
    );
  }

  return (
    <main className="flex flex-col pb-24 items-center">
      {/* Desktop */}
      <div className="w-full lg:gap-10 lg:flex lg:max-w-250">
        {/* LEFT */}
        <div className="hidden lg:block lg:flex-3/5">
          <section className="w-full">
            <ImageCarousel
              media={post.media}
              auctionStatus="OPENED"
              enableAutoPlay
            />
          </section>

          <section>
            <BoardDetailHeader
              title={post.title}
              categoryName={post.category?.name}
              authorNickname={post.author.nickname}
              authorId={post.authorId}
              avatarUrl={post.author.avatarUrl}
              createdAt={post.createdAt}
              isOwner={post.isOwner}
              onEdit={() =>
                navigate(`/board/upload?mode=edit&boardId=${post.id}`)
              }
              onDelete={handleDelete}
            />

            <div className="px-6 py-5">
              <div className="min-h-40 whitespace-pre-wrap break-all text-left text-grayscale-dark">
                {post.body}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT */}
        {/* RIGHT */}
        <section className="hidden flex-2/5 lg:flex lg:flex-col lg:gap-4 lg:pr-10 lg:sticky lg:top-10 lg:self-start h-fit">
          <div className="flex h-full min-h-0 flex-col gap-5">
            <div className="bg-white rounded-lg">
              <VotePanel
                vote={myVote}
                counts={voteCounts}
                onVote={handleVote}
                allowUnvote
              />
            </div>
            <div className="bg-white rounded-lg h-[400px] flex flex-col overflow-hidden">
              {renderCommentPanel()}
            </div>
          </div>
        </section>
      </div>

      {/* Mobile */}
      <div className="lg:hidden w-full px-4 py-6 space-y-5">
        <div className="bg-white rounded-lg overflow-hidden">
          <ImageCarousel
            media={post.media}
            auctionStatus="OPENED"
            enableAutoPlay
          />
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
          totalCount={totalCommentCount}
          cardBase="bg-white"
          renderCommentPanel={renderCommentPanel}
          onEdit={() => navigate(`/board/upload?mode=edit&boardId=${post.id}`)}
          onDelete={handleDelete}
        />
      </div>
    </main>
  );
}

/* ================== MobileTabs ================== */

function MobileTabs({
  post,
  totalCount,
  cardBase,
  renderCommentPanel,
  onEdit,
  onDelete,
}: {
  post: PostDetail;
  totalCount: number;
  cardBase: string;
  renderCommentPanel: () => React.ReactNode;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [tab, setTab] = useState<"detail" | "comment">("detail");

  // totalCount prop 사용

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
          댓글 {totalCount}개
        </button>
      </div>

      {tab === "detail" ? (
        <div className="text-left">
          <BoardDetailHeader
            title={post.title}
            categoryName={post.category?.name}
            authorNickname={post.author.nickname}
            authorId={post.authorId}
            avatarUrl={post.author.avatarUrl}
            createdAt={post.createdAt}
            isOwner={post.isOwner}
            onEdit={onEdit}
            onDelete={onDelete}
          />

          <div className="px-6 pb-6 mt-5 min-h-40 whitespace-pre-wrap break-all text-grayscale-dark">
            {post.body}
          </div>
        </div>
      ) : (
        <div className="h-[70vh]">{renderCommentPanel()}</div>
      )}
    </div>
  );
}
