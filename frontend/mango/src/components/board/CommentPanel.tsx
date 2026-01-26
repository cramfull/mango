import { useMemo, useState, useCallback } from "react";
import LikeButton from "../buttons/LikeButton";
import FilterIcon from "/icons/board/filter.svg";
import SendIcon from "/icons/board/send.svg";

export type Comment = {
  id: string | number;
  user: { id: string | number; nickname: string };
  content: string;
  createdAt: string;
  likesTotalCount: number;
  likedByMe: boolean;
  parentId: Comment["id"] | null;
};

type Props = {
  comments: Comment[];
  me: { id: string | number; nickname: string };
  postAuthorId: string | number;

  onCreate: (args: {
    content: string;
    parentId: Comment["id"] | null;
  }) => Promise<void>;
  onToggleLike: (commentId: Comment["id"], next: boolean) => Promise<void>;

  onUpdate?: (args: {
    commentId: Comment["id"];
    content: string;
  }) => Promise<void>;
  onDelete?: (commentId: Comment["id"]) => Promise<void>;

  className?: string;
};

type SortKey = "latest" | "popular";

export default function CommentPanel({
  comments,
  me,
  postAuthorId,
  onCreate,
  onToggleLike,
  onUpdate,
  onDelete,
  className,
}: Props) {
  const [sort, setSort] = useState<SortKey>("latest");
  const [sortOpen, setSortOpen] = useState(false);

  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [expandedReplies, setExpandedReplies] = useState<
    Record<string | number, boolean>
  >({});

  const [editingId, setEditingId] = useState<Comment["id"] | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const topLevel = useMemo(
    () => comments.filter((c) => c.parentId === null),
    [comments],
  );
  const topLevelCount = topLevel.length;

  const childrenByParent = useMemo(() => {
    const map = new Map<Comment["id"], Comment[]>();
    comments.forEach((c) => {
      if (c.parentId === null) return;
      const arr = map.get(c.parentId) ?? [];
      arr.push(c);
      map.set(c.parentId, arr);
    });
    return map;
  }, [comments]);

  const sortedTopLevel = useMemo(() => {
    const arr = [...topLevel];
    if (sort === "popular")
      arr.sort((a, b) => b.likesTotalCount - a.likesTotalCount);
    else arr.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return arr;
  }, [topLevel, sort]);

  const sortReplies = useCallback(
    (arr: Comment[]) => {
      const copy = [...arr];
      if (sort === "popular")
        copy.sort((a, b) => b.likesTotalCount - a.likesTotalCount);
      else copy.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      return copy;
    },
    [sort],
  );

  const toggleReplies = (parentId: Comment["id"]) => {
    setExpandedReplies((prev) => ({ ...prev, [parentId]: !prev[parentId] }));
  };

  const submit = async () => {
    const content = value.trim();
    if (!content || submitting) return;
    setSubmitting(true);
    try {
      await onCreate({ content, parentId: replyTo?.id ?? null });

      setValue("");
      setReplyTo(null);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (c: Comment) => {
    setEditingId(c.id);
    setEditingValue(c.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const saveEdit = async (c: Comment) => {
    const next = editingValue.trim();
    if (!next || !onUpdate) return;
    await onUpdate({ commentId: c.id, content: next });
    cancelEdit();
  };

  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const startReply = (parent: Comment) => {
    setReplyTo(parent);
    // 답글 달기 누르면 답글 목록 자동 펼치고 싶으면:
    setExpandedReplies((prev) => ({ ...prev, [parent.id]: true }));
  };

  const cancelReply = () => setReplyTo(null);

  return (
    <div
      className={[
        "flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-grayscale-light bg-white",
        className ?? "",
      ].join(" ")}
    >
      {/* 헤더 */}
      <div className="relative flex items-center justify-between border-b border-grayscale-light px-5 py-4">
        <div className="text-sm font-extrabold text-grayscale-dark">
          댓글 <span className="ml-1">{topLevelCount}</span>
        </div>

        <div className="relative">
          <button
            type="button"
            className="rounded-lg p-2 text-grayscale-dark/60 hover:bg-grayscale-light/30"
            aria-label="sort"
            onClick={() => setSortOpen((v) => !v)}
          >
            <img src={FilterIcon} alt="" className="h-4.5 w-4.5" />
          </button>

          {sortOpen && (
            <div className="absolute right-0 top-11 z-20 w-30 overflow-hidden rounded-xl border border-grayscale-light/60 bg-white shadow-sm">
              <button
                type="button"
                onClick={() => {
                  setSort("latest");
                  setSortOpen(false);
                }}
                className={[
                  "w-full px-3 py-2 text-left text-sm hover:bg-grayscale-light/30",
                  sort === "latest"
                    ? "font-bold text-grayscale-dark"
                    : "text-grayscale-dark/80",
                ].join(" ")}
              >
                최신순
              </button>
              <button
                type="button"
                onClick={() => {
                  setSort("popular");
                  setSortOpen(false);
                }}
                className={[
                  "w-full px-3 py-2 text-left text-sm hover:bg-grayscale-light/30",
                  sort === "popular"
                    ? "font-bold text-grayscale-dark"
                    : "text-grayscale-dark/80",
                ].join(" ")}
              >
                인기순
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 리스트 */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
        <div className="space-y-4 pb-24">
          {sortedTopLevel.map((c) => {
            const repliesRaw = childrenByParent.get(c.id) ?? [];
            const replies = sortReplies(repliesRaw);

            const hasReplies = replies.length > 0;
            const expanded = !!expandedReplies[c.id];

            const isMine = c.user.id === me.id;
            const isAuthor = c.user.id === postAuthorId;

            return (
              <div key={c.id} className="flex flex-col">
                {/* ===== 1줄 ===== */}
                <div className="flex items-center justify-between gap-3">
                  {/* 왼쪽: 닉네임 + 댓글 */}
                  <div className="flex min-w-0 items-center gap-2 text-[14px] leading-5 text-grayscale-dark">
                    <span className="shrink-0 font-extrabold">
                      {c.user.nickname}
                    </span>
                    {isAuthor && (
                      <span className="shrink-0 rounded-full bg-grayscale-light/40 px-1 py-0.5 text-[11px] font-bold text-grayscale-dark/70">
                        글쓴이
                      </span>
                    )}

                    {editingId === c.id ? (
                      <span className="inline-flex min-w-0 flex-1 items-center gap-2">
                        <input
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          className="w-full rounded-md border border-grayscale-light bg-white px-2 py-1 text-[14px] outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(c)}
                          className="whitespace-nowrap text-xs font-bold text-primary-accent"
                        >
                          저장
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="whitespace-nowrap text-xs font-bold text-grayscale-dark/50"
                        >
                          취소
                        </button>
                      </span>
                    ) : (
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {c.content}
                      </span>
                    )}
                  </div>

                  {/* 오른쪽: 수정/삭제 + 하트 */}
                  <div className="flex shrink-0 items-center gap-2">
                    {isMine && editingId !== c.id && (
                      <>
                        <button
                          type="button"
                          className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                          onClick={() => startEdit(c)}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                          onClick={async () => {
                            if (!onDelete) return;
                            await onDelete(c.id);
                          }}
                        >
                          삭제
                        </button>
                      </>
                    )}

                    <LikeButton
                      active={c.likedByMe}
                      count={c.likesTotalCount}
                      showCount
                      onToggle={(next) => onToggleLike(c.id, next)}
                      className="self-center leading-none"
                    />
                  </div>
                </div>

                {/* ===== 2줄 ===== */}
                <button
                  type="button"
                  onClick={() => startReply(c)}
                  className="mt-0.5 text-left text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                >
                  답글 달기
                </button>
                {/* ===== 대댓글(더보기/접기) ===== */}
                {hasReplies && (
                  <div className="mt-1 pl-2">
                    {!expanded ? (
                      <button
                        type="button"
                        onClick={() => toggleReplies(c.id)}
                        className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                      >
                        답글 {replies.length}개 더 보기
                      </button>
                    ) : (
                      <div className="space-y-2">
                        {replies.map((r) => {
                          const isReplyMine = r.user.id === me.id;

                          return (
                            <div key={r.id} className="flex flex-col pl-4">
                              {/* 1줄: 닉네임+내용 + 수정/삭제 + 좋아요(원하면) */}
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-2 text-[14px] leading-5 text-grayscale-dark">
                                  <span className="shrink-0 font-extrabold">
                                    {r.user.nickname}
                                  </span>

                                  {editingId === r.id ? (
                                    <span className="inline-flex min-w-0 flex-1 items-center gap-2">
                                      <input
                                        value={editingValue}
                                        onChange={(e) =>
                                          setEditingValue(e.target.value)
                                        }
                                        className="w-full rounded-md border border-grayscale-light bg-white px-2 py-1 text-[14px] outline-none"
                                        autoFocus
                                      />
                                      <button
                                        type="button"
                                        onClick={() => saveEdit(r)}
                                        className="whitespace-nowrap text-xs font-bold text-primary-accent"
                                      >
                                        저장
                                      </button>
                                      <button
                                        type="button"
                                        onClick={cancelEdit}
                                        className="whitespace-nowrap text-xs font-bold text-grayscale-dark/50"
                                      >
                                        취소
                                      </button>
                                    </span>
                                  ) : (
                                    <span className="min-w-0 flex-1 truncate font-medium">
                                      {r.content}
                                    </span>
                                  )}
                                </div>

                                <div className="flex shrink-0 items-center gap-2">
                                  {isReplyMine && editingId !== r.id && (
                                    <>
                                      <button
                                        type="button"
                                        className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                                        onClick={() => startEdit(r)}
                                      >
                                        수정
                                      </button>
                                      <button
                                        type="button"
                                        className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                                        onClick={async () => {
                                          if (!onDelete) return;
                                          await onDelete(r.id);
                                        }}
                                      >
                                        삭제
                                      </button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => toggleReplies(c.id)}
                          className="mt-1 text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                        >
                          답글 접기
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 입력바 */}
      <div className="sticky bottom-0 z-10 border-t border-grayscale-light bg-white px-5 py-4">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-xl bg-primary-accent/10 px-3 py-2">
            <div className="min-w-0 text-[12px] font-extrabold text-primary-accent">
              @{replyTo.user.nickname} 님에게 답글 작성 중
            </div>
            <button
              type="button"
              onClick={cancelReply}
              className="shrink-0 text-[12px] font-bold text-grayscale-dark/60 hover:text-grayscale-dark/80"
            >
              취소
            </button>
          </div>
        )}

        <div className="flex items-center rounded-full bg-grayscale-light/30 px-2">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
            placeholder={
              replyTo
                ? `@${replyTo.user.nickname} 님에게 답글 달기...`
                : "댓글을 입력하세요"
            }
            className="w-full bg-transparent pl-2 text-[14px] text-grayscale-dark placeholder:text-grayscale-dark/35 focus:outline-none"
          />

          <button
            type="button"
            onClick={submit}
            disabled={!value.trim() || submitting}
            className={[
              "grid h-9 w-9 place-items-center rounded-full",
              "cursor-pointer disabled:cursor-default",
            ].join(" ")}
            aria-label="send"
          >
            <img src={SendIcon} alt="" className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
