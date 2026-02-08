import { useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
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
  replyCount?: number;
};

type Props = {
  comments: Comment[];
  totalCount?: number;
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
  onLoadReplies?: (commentId: Comment["id"]) => Promise<void>;
  onSortChange?: (sort: SortKey) => void;

  onLoadMore?: () => void;
  hasNext?: boolean;

  className?: string;
};

type SortKey = "latest" | "popular";

export default function CommentPanel({
  comments,
  totalCount,
  me,
  postAuthorId,
  onCreate,
  onToggleLike,
  onUpdate,
  onDelete,
  onLoadReplies,
  onSortChange,
  onLoadMore,
  hasNext,
  className,
}: Props) {
  const [sort, setSort] = useState<SortKey>("latest");
  const [sortOpen, setSortOpen] = useState(false);

  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showLimitPopup, setShowLimitPopup] = useState(false);
  const [limitMessage, setLimitMessage] = useState<string | null>(null);

  const showRateLimitMessage = (msg: string) => {
    if (limitMessage) return;
    setLimitMessage(msg);
    setTimeout(() => setLimitMessage(null), 2000);
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (next.length > 200) {
      if (!showLimitPopup) {
        setShowLimitPopup(true);
        setTimeout(() => setShowLimitPopup(false), 2000);
      }
      return;
    }
    setValue(next);
  };

  // reply loading 상태 관리
  const [loadingReplies, setLoadingReplies] = useState<
    Record<string | number, boolean>
  >({});
  const [expandedReplies, setExpandedReplies] = useState<
    Record<string | number, boolean>
  >({});

  const [editingId, setEditingId] = useState<Comment["id"] | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (next.length > 200) {
      if (!showLimitPopup) {
        setShowLimitPopup(true);
        setTimeout(() => setShowLimitPopup(false), 2000);
      }
      return;
    }
    setEditingValue(next);
  };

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

  // 서버 사이드 정렬을 가정하므로 로컬 정렬 로직 제거 (props로 받은 순서 그대로 렌더링)
  // 단, 대댓글은 생성 순(오래된 순)이 자연스러울 수 있음. 일단 그대로 둠.

  const handleSortChange = (newSort: SortKey) => {
    setSort(newSort);
    setSortOpen(false);
    onSortChange?.(newSort);
    setExpandedReplies({});
  };

  const toggleReplies = async (parentId: Comment["id"]) => {
    const nextState = !expandedReplies[parentId];
    setExpandedReplies((prev) => ({ ...prev, [parentId]: nextState }));

    // 펼칠 때, 대댓글이 없거나(아직 안 불러옴) 하면 불러오기 시도
    if (nextState && onLoadReplies) {
      const children = childrenByParent.get(parentId) || [];
      if (children.length === 0) {
        setLoadingReplies((prev) => ({ ...prev, [parentId]: true }));
        try {
          await onLoadReplies(parentId);
        } finally {
          setLoadingReplies((prev) => ({ ...prev, [parentId]: false }));
        }
      }
    } else if (!nextState) {
      // 접을 때: 부모 댓글로 스크롤 이동 (포커스 유지)
      // 모바일 호환성을 위해 scrollIntoView 대신 수동 계산 사용
      setTimeout(() => {
        const el = document.getElementById(`comment-${parentId}`);
        if (el && listRef.current) {
          const container = listRef.current;
          const elRect = el.getBoundingClientRect();
          const containerRect = container.getBoundingClientRect();
          const currentScroll = container.scrollTop;

          // 현재 컨테이너 내에서의 요소 위치 계산
          const relativeTop = elRect.top - containerRect.top;

          // 중앙 정렬을 위한 타겟 스크롤 위치 (현재 스크롤 + 상대 위치 - 컨테이너 반 + 요소 반)
          const targetScroll = currentScroll + relativeTop - (container.clientHeight / 2) + (elRect.height / 2);

          container.scrollTo({ top: targetScroll, behavior: "smooth" });
        }
      }, 100);
    }
  };

  const submit = async () => {
    const content = value.trim();
    if (!content || submitting) return;
    setSubmitting(true);

    const targetParentId = replyTo?.id;

    try {
      await onCreate({ content, parentId: replyTo?.id ?? null });

      setValue("");
      setReplyTo(null);

      if (targetParentId) {
        // 답글 작성 완료: 접지 않고(사용자 요청 변경), 새 댓글(맨 아래)이 보이도록 스크롤 이동
        setTimeout(() => {
          const el = document.getElementById(`comment-${targetParentId}`);
          if (el && listRef.current) {
            const container = listRef.current;
            const elRect = el.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const currentScroll = container.scrollTop;

            // 요소의 container 상단 기준 상대 위치
            const relativeTop = elRect.top - containerRect.top;

            // 요소의 바닥 부분이 화면 하단에 오도록 스크롤 (여유 공간 50px)
            const targetScroll =
              currentScroll +
              relativeTop +
              elRect.height -
              container.clientHeight +
              50;

            container.scrollTo({ top: targetScroll, behavior: "smooth" });
          }
        }, 300);
      } else {
        // 새 댓글 작성 시: 전체 초기화되므로 열려있는 답글State도 모두 초기화(닫기)
        setExpandedReplies({});
        // 새 댓글: 맨 위로 스크롤
        listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e: any) {
      const msg = e.response?.data?.message || "오류가 발생했습니다.";
      showRateLimitMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (c: Comment) => {
    cancelReply(); // 답글 작성 중이면 취소
    setEditingId(c.id);
    setEditingValue(c.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const saveEdit = async (c: Comment) => {
    const next = editingValue.trim();
    if (!onUpdate) return;
    if (!next) {
      showRateLimitMessage("내용을 입력해주세요.");
      return;
    }
    try {
      await onUpdate({ commentId: c.id, content: next });
      cancelEdit();
    } catch (e: any) {
      const msg = e.response?.data?.message || "수정에 실패했습니다.";
      showRateLimitMessage(msg);
    }
  };

  const [replyTo, setReplyTo] = useState<Comment | null>(null);

  const startReply = (parent: Comment) => {
    cancelEdit(); // 수정 중이면 취소
    setReplyTo(parent);
    // 답글 달기 누르면 답글 목록 자동 펼치고, 없으면 불러오기
    if (!expandedReplies[parent.id]) {
      toggleReplies(parent.id);
    }
  };

  const cancelReply = () => setReplyTo(null);

  // Infinite Scroll Observer
  const observerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 답글 모드 진입 시 입력창 포커스 (약간의 지연 추가로 확실히 포커스 이동)
  useEffect(() => {
    if (replyTo) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [replyTo]);

  useEffect(() => {
    if (!onLoadMore || !hasNext) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { threshold: 0.5 }
    );

    if (observerRef.current) observer.observe(observerRef.current);

    return () => observer.disconnect();
  }, [onLoadMore, hasNext]);

  return (
    <div
      className={[
        "relative flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-grayscale-light bg-white",
        className ?? "",
      ].join(" ")}
    >
      {/* 글자수 제한 팝업 */}
      <div
        className={[
          "pointer-events-none absolute left-1/2 bottom-24 z-50 -translate-x-1/2 transition-opacity duration-300",
          showLimitPopup ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        <div className="rounded-lg bg-black/70 px-4 py-2 text-sm font-bold text-white shadow-lg backdrop-blur-sm">
          최대 글자수를 초과했습니다.
        </div>
      </div>
      {/* 도배 방지 팝업 (Rate Limit) */}
      <div
        className={[
          "pointer-events-none absolute left-1/2 bottom-24 z-50 -translate-x-1/2 transition-opacity duration-300",
          limitMessage ? "opacity-100" : "opacity-0",
        ].join(" ")}
      >
        <div className="rounded-lg bg-black/70 px-4 py-2 text-sm font-bold text-white shadow-lg backdrop-blur-sm">
          {limitMessage}
        </div>
      </div>

      {/* 헤더 */}
      <div className="relative flex items-center justify-between border-b border-grayscale-light px-5 py-4">
        <div className="text-sm font-extrabold text-grayscale-dark">
          댓글 <span className="ml-1">{totalCount ?? topLevelCount}</span>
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
                onClick={() => handleSortChange("latest")}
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
                onClick={() => handleSortChange("popular")}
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
      <div
        ref={listRef}
        className="flex-1 min-h-0 overflow-y-auto px-3 py-4 [&::-webkit-scrollbar]:hidden"
      >
        <div className="space-y-2">
          {topLevel.map((c) => {
            const replies = childrenByParent.get(c.id) ?? []; // 이미 정렬되어 있다고 가정
            // const replies = sortReplies(repliesRaw);

            const hasReplies = replies.length > 0;
            const expanded = !!expandedReplies[c.id];
            const isLoading = !!loadingReplies[c.id];

            const isMine = String(c.user.id) === String(me.id);
            const isAuthor = String(c.user.id) === String(postAuthorId);
            const isReplying = replyTo?.id === c.id;

            return (
              <div
                key={c.id}
                id={`comment-${c.id}`}
                className={[
                  "flex flex-col rounded-lg p-2 transition-all duration-200",
                  isReplying ? "bg-primary-accent/10" : "",
                ].join(" ")}
              >
                {/* ===== 1줄 ===== */}
                <div className="flex items-start justify-between gap-3">
                  {/* 왼쪽: 닉네임 + 댓글 */}
                  <div className="flex-1 min-w-0 text-left text-[14px] leading-5 text-grayscale-dark">
                    {editingId === c.id ? (
                      <div className="flex w-full items-start gap-2">
                        <div className="w-full">
                          <input
                            value={editingValue}
                            onChange={handleEditChange}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && editingValue.trim()) {
                                saveEdit(c);
                              }
                            }}
                            placeholder="내용을 입력해주세요"
                            className={[
                              "w-full rounded-md border bg-white px-2 py-1 text-[14px] outline-none transition-colors",
                              !editingValue.trim()
                                ? "border-red-300 focus:border-red-300"
                                : "border-grayscale-light focus:border-primary-accent",
                            ].join(" ")}
                            autoFocus
                          />
                          <div className={`mt-1 text-right text-[10px] ${editingValue.length >= 200 ? 'text-red-500 font-bold' : 'text-grayscale-dark/40'}`}>
                            {editingValue.length}/200
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(c)}
                            disabled={!editingValue.trim()}
                            className={[
                              "whitespace-nowrap text-xs font-bold transition-colors",
                              !editingValue.trim()
                                ? "cursor-not-allowed text-grayscale-dark/30"
                                : "text-primary-accent hover:text-primary-accent/80",
                            ].join(" ")}
                          >
                            저장
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="whitespace-nowrap text-xs font-bold text-grayscale-dark/50 hover:text-grayscale-dark/80"
                          >
                            취소
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="break-all whitespace-pre-wrap">
                        <span className="font-extrabold">
                          {c.user.nickname}
                        </span>
                        {isAuthor && (
                          <img
                            src="/icons/user/edit.svg"
                            alt="writer"
                            className="inline-block w-3 h-3 opacity-50 ml-1 mb-1 align-middle"
                          />
                        )}
                        <span className="font-medium ml-2">
                          {c.content}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* 오른쪽: 수정/삭제 + 하트 */}
                  <div className="flex shrink-0 items-start pl-1">
                    <LikeButton
                      active={c.likedByMe}
                      count={c.likesTotalCount}
                      showCount
                      size={24}
                      onToggle={(next) => onToggleLike(c.id, next)}
                      className="self-center leading-none"
                    />
                  </div>
                </div>

                {/* ===== 2줄 ===== */}
                <div className="mt-0.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => startReply(c)}
                    className="text-left text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                  >
                    답글 달기
                  </button>

                  {isMine && editingId !== c.id && (
                    <CommentActionMenu
                      onEdit={() => startEdit(c)}
                      onDelete={async () => {
                        if (!onDelete) return;
                        await onDelete(c.id);
                      }}
                    />
                  )}
                </div>
                {/* ===== 대댓글(더보기/접기) ===== */}
                {(hasReplies || (c.replyCount || 0) > 0) && (
                  <div className="mt-1 pl-2">
                    {!expanded ? (
                      <button
                        type="button"
                        onClick={() => toggleReplies(c.id)}
                        className="text-[12px] font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
                      >
                        {isLoading
                          ? "답글 불러오는 중..."
                          : `답글 ${c.replyCount ?? 0}개 더 보기`}
                      </button>
                    ) : (
                      <div className="space-y-1">
                        {replies.map((r) => {
                          const isReplyMine = String(r.user.id) === String(me.id);
                          const isReplying = replyTo?.id === r.id;

                          return (
                            <div
                              key={r.id}
                              id={`comment-${r.id}`}
                              className={[
                                "flex flex-col ml-2 pt-2 transition-all duration-200",
                                isReplying ? "bg-primary-accent/10" : "",
                              ].join(" ")}
                            >
                              {/* 1줄: 닉네임+내용 + 수정/삭제 + 좋아요(원하면) */}
                              <div className="flex items-start justify-between gap-1">
                                <div className="flex-1 min-w-0 text-left text-[14px] leading-5 text-grayscale-dark">
                                  {editingId === r.id ? (
                                    <div className="flex w-full items-start gap-2">
                                      <div className="w-full">
                                        <input
                                          value={editingValue}
                                          onChange={handleEditChange}
                                          onKeyDown={(e) => {
                                            if (e.key === "Enter" && editingValue.trim()) {
                                              saveEdit(r);
                                            }
                                          }}
                                          placeholder="내용을 입력해주세요"
                                          className={[
                                            "w-full rounded-md border bg-white px-2 py-1 text-[14px] outline-none transition-colors",
                                            !editingValue.trim()
                                              ? "border-red-300 focus:border-red-300"
                                              : "border-grayscale-light focus:border-primary-accent",
                                          ].join(" ")}
                                          autoFocus
                                        />
                                        <div className={`mt-1 text-right text-[10px] ${editingValue.length >= 200 ? 'text-red-500 font-bold' : 'text-grayscale-dark/40'}`}>
                                          {editingValue.length}/200
                                        </div>
                                      </div>
                                      <div className="flex shrink-0 gap-2 pt-1">
                                        <button
                                          type="button"
                                          onClick={() => saveEdit(r)}
                                          disabled={!editingValue.trim()}
                                          className={[
                                            "whitespace-nowrap text-xs font-bold transition-colors",
                                            !editingValue.trim()
                                              ? "cursor-not-allowed text-grayscale-dark/30"
                                              : "text-primary-accent hover:text-primary-accent/80",
                                          ].join(" ")}
                                        >
                                          저장
                                        </button>
                                        <button
                                          type="button"
                                          onClick={cancelEdit}
                                          className="whitespace-nowrap text-xs font-bold text-grayscale-dark/50 hover:text-grayscale-dark/80"
                                        >
                                          취소
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="break-all whitespace-pre-wrap">
                                      <span className="font-extrabold mr-2">
                                        {r.user.nickname}
                                        {String(r.user.id) === String(postAuthorId) && (
                                          <img
                                            src="/icons/user/edit.svg"
                                            alt="writer"
                                            className="inline-block w-3 h-3 opacity-50 ml-1 mb-1 align-middle"
                                          />
                                        )}
                                      </span>
                                      <span className="font-medium mr-1">{r.content}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex shrink-0 items-start pl-1">
                                  <LikeButton
                                    active={r.likedByMe}
                                    count={r.likesTotalCount}
                                    showCount
                                    size={24}
                                    onToggle={(next) => onToggleLike(r.id, next)}
                                    className="self-center leading-none"
                                  />
                                </div>
                              </div>

                              {/* 답글 하단: 수정/삭제 */}
                              {isReplyMine && editingId !== r.id && (
                                <div className="mt-0.5 flex justify-end">
                                  <CommentActionMenu
                                    onEdit={() => startEdit(r)}
                                    onDelete={async () => {
                                      if (!onDelete) return;
                                      await onDelete(r.id);
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => toggleReplies(c.id)}
                          className="text-[12px]  font-bold text-grayscale-dark/50 hover:text-grayscale-dark/70"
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
          {/* Scroll Observer Target */}
          <div ref={observerRef} className="h-1" />
        </div>
      </div>

      {/* 입력바 */}
      <div className="border-t border-grayscale-light bg-white px-3 py-4 shrink-0">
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
            ref={inputRef}
            value={value}
            onChange={handleValueChange}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={
              replyTo
                ? `@${replyTo.user.nickname} 님에게 답글 달기...`
                : "댓글을 입력하세요"
            }
            className="w-full bg-transparent pl-2 text-[14px] text-grayscale-dark placeholder:text-grayscale-dark/35 focus:outline-none"
          />
          <span className={`mr-2 shrink-0 text-[10px] ${value.length >= 200 ? 'text-red-500 font-bold' : 'text-grayscale-dark/40'}`}>
            {value.length}/200
          </span>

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

function CommentActionMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuPos, setMenuPos] = useState<{
    bottom?: number;
    right?: number;
  }>({});

  const toggleOpen = () => {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      // 화면 기준 위쪽으로 열리도록 계산 (Fixed Position)
      // bottom 값 = 전체 높이 - 버튼의 상단 위치 + 여백
      setMenuPos({
        bottom: window.innerHeight - rect.top + 4,
        right: document.documentElement.clientWidth - rect.right,
      });
      setIsOpen(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleScroll = () => setIsOpen(false);

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggleOpen}
        className="p-1 px-2 text-grayscale-dark/50 hover:bg-grayscale-light/30 hover:text-grayscale-dark rounded"
      >
        <span className="text-lg font-bold leading-none">⋯</span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[9999] w-20 overflow-hidden rounded-md border border-grayscale-light bg-white shadow-lg"
            style={{
              bottom: menuPos.bottom,
              right: menuPos.right,
            }}
          >
            <button
              type="button"
              onClick={() => {
                onEdit();
                setIsOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-[12px] hover:bg-grayscale-light/30"
            >
              수정
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete();
                setIsOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-[12px] text-red-500 hover:bg-grayscale-light/30"
            >
              삭제
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
