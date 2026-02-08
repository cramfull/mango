import React, { useEffect, useMemo, useState, forwardRef, memo } from "react";
import { useInView } from "react-intersection-observer";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";
import VideoPlayer from "../carousel/VideoPlayer";
import { normalizeUrl, handleImgError, handleAvatarError } from "../../utils/urlUtils";
import BuyIcon from "../../assets/buy.svg";
import ByeIcon from "../../assets/bye.svg";
import type { ContentItem, MixedContentResponse } from "../../type/snap/snapType";
import type { AuctionData } from "../../type/snap/auctionSnapType";
import type { BoardData } from "../../type/snap/boardSnapType";
import {
  postAuctionLike,
  deleteAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import {
  createBoardVote,
  updateBoardVote,
  deleteBoardVote,
} from "../../service/core/boards/fetchVote";
import {
  postAuctionReminder,
  deleteAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
import LinkButton from "../buttons/LinkButton";
import LikeButton from "../buttons/LikeButton";
import ThumbsUpIcon from "../../assets/thumbs/ThumbsUpIcon";
import ThumbsDownIcon from "../../assets/thumbs/ThumbsDownIcon";
import type { VoteState } from "../board/VotePanel";
import { useNavigate, Link } from "react-router-dom";
import Button from "../buttons/Button";
import { postSnapView } from "../../service/snap/fetchSnap";
import BellIcon from "../../assets/common/BellIcon";
import useAuthStore from "../../store/auth/useAuthStore";

const SnapContent = forwardRef<HTMLElement, { content: ContentItem }>(
  ({ content }, ref) => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { userType } = useAuthStore();
    const { ref: inViewRef, inView } = useInView({
      threshold: 0.7,
    });

    // Combining refs: the one from parent (for prefetching) and the internal one (for view count)
    const setRefs = (node: HTMLElement | null) => {
      // internal ref for inView logic
      inViewRef(node);
      // external ref passed from SnapPage
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLElement | null>).current = node;
      }
    };

    if (!content || !content.content) {
      return null;
    }

    const isAuction = content.type === "AUCTION";
    const data = content.content;
    const thumbnail = data?.thumbnail;

    // 상태 관리
    const [isLiked, setIsLiked] = useState(
      isAuction ? (data as AuctionData).isLiked : false,
    );
    const [boardVoteData, setBoardVoteData] = useState(
      !isAuction ? (data as BoardData).vote : null,
    );
    const [isReminded, setIsReminded] = useState(
      isAuction ? (data as AuctionData).isReminder : false,
    );

    // [New] prop 변경 시 로컬 상태 동기화 (상세 페이지 다녀왔을 때 대응)
    useEffect(() => {
      setIsLiked(isAuction ? (data as AuctionData).isLiked : false);
      setIsReminded(isAuction ? (data as AuctionData).isReminder : false);
      setBoardVoteData(!isAuction ? (data as BoardData).vote : null);
    }, [data, isAuction]);

    // 캐시 동기화 함수
    const updateCache = (updater: (item: any) => any) => {
      queryClient.setQueryData<InfiniteData<MixedContentResponse>>(
        ["snapList", userType],
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              contents: page.contents.map((c) => {
                const cId = c.type === "AUCTION" ? (c.content as AuctionData).id : (c.content as BoardData).boardId;
                const currentId = isAuction ? auctionData?.id : boardData?.boardId;
                if (c.type === content.type && cId === currentId) {
                  return { ...c, content: updater(c.content) };
                }
                return c;
              }),
            })),
          };
        },
      );
    };

    // 타입 가드를 사용한 안전한 타입 캐스팅
    const auctionData = (isAuction ? data : null) as AuctionData | null;
    const boardData = (!isAuction ? data : null) as BoardData | null;

    const writer = data.writer;

    function formatOpenAt(openAt: string) {
      if (!openAt) return "";

      const date = new Date(openAt);

      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const hour = String(date.getHours()).padStart(2, "0");
      const minute = String(date.getMinutes()).padStart(2, "0");

      return `${month}/${day} ${hour}:${minute} 예정`;
    }

    // 투표 결과 비율 계산
    const { agreePct, disagreePct } = useMemo(() => {
      if (!boardVoteData || boardVoteData.totalCount === 0) {
        return { agreePct: 50, disagreePct: 50 };
      }
      const p = Math.round(
        (boardVoteData.agreeCount / boardVoteData.totalCount) * 100,
      );
      return { agreePct: p, disagreePct: 100 - p };
    }, [boardVoteData]);

    // 찜하기/좋아요 핸들러
    const handleLike = async (nextValue: boolean) => {
      if (!isAuction || !auctionData) return;

      try {
        if (!nextValue) {
          await deleteAuctionLike(auctionData.id);
        } else {
          await postAuctionLike(auctionData.id);
        }
        setIsLiked(nextValue);
        updateCache((prev) => ({ ...prev, isLiked: nextValue }));
      } catch (err) {
        console.error("찜하기 실패", err);
      }
    };

    // 알림 신청 핸들러
    const handleReminder = async () => {
      if (!isAuction || !auctionData) return;

      try {
        if (isReminded) {
          await deleteAuctionReminder(auctionData.id);
        } else {
          await postAuctionReminder(auctionData.id);
        }
        setIsReminded(!isReminded);
        updateCache((prev) => ({ ...prev, isReminder: !isReminded }));
      } catch (err) {
        console.error("알림 신청 실패", err);
      }
    };

    // 투표 핸들러
    const handleVote = async (agree: boolean) => {
      if (isAuction || !boardData || !boardVoteData) return;

      const currentChoice = boardVoteData.myChoice;

      try {
        let updatedVote;
        if (currentChoice === null) {
          // 첫 투표
          updatedVote = await createBoardVote(boardData.boardId, agree);
        } else if (currentChoice === agree) {
          // 투표 취소
          updatedVote = await deleteBoardVote(boardData.boardId);
        } else {
          // 투표 변경
          updatedVote = await updateBoardVote(boardData.boardId, agree);
        }

        const newMyChoice = agree === currentChoice ? null : agree;
        setBoardVoteData((prev) =>
          prev
            ? {
              ...prev,
              ...(updatedVote || {}),
              myChoice: newMyChoice,
            }
            : null,
        );
        updateCache((prev) => ({
          ...prev,
          vote: {
            ...prev.vote,
            ...(updatedVote || {}),
            myChoice: newMyChoice,
          },
        }));
      } catch (err) {
        console.error("투표 처리 실패", err);
      }
    };

    // 읽음 처리 (조회수 증가) - 한 번만 실행되도록 별도 상태 관리
    const [viewTracked, setViewTracked] = useState(false);
    useEffect(() => {
      const isUser = useAuthStore.getState().userType === "User";
      if (inView && isUser && !viewTracked) {
        const id = isAuction ? auctionData?.id : boardData?.boardId;
        if (id) {
          postSnapView(id, content.type);
          setViewTracked(true);
        }
      }
    }, [inView, isAuction, auctionData?.id, boardData?.boardId, content.type, viewTracked]);

    const getIconState = (variant: boolean): VoteState => {
      if (!boardVoteData) return "idle";
      const { myChoice } = boardVoteData;

      // Snap UI 디자인에 맞게 아이콘 상태 반전
      // 선택된 버튼의 아이콘은 흰색(idle state)이 나와야 함
      // 선택되지 않은 버튼의 아이콘은 색상(selected state)이 나와야 함
      if (myChoice === null) return "selected";
      return myChoice === variant ? "idle" : "disabled";
    };

    const handleNavigateDetail = () => {
      if (isAuction && auctionData) {
        navigate(`/auction/detail/${auctionData.id}`);
      } else if (!isAuction && boardData) {
        navigate(`/board/detail/${boardData.boardId}`);
      }
    };

    return (
      <section
        ref={setRefs}
        id={`${content.type}-${isAuction ? auctionData?.id : boardData?.boardId}`}
        className="relative h-screen w-full lg:max-w-110 mx-auto bg-neutral-900 flex flex-col snap-start snap-stop-always shrink-0 transform-gpu"
        style={{ backfaceVisibility: "hidden", willChange: "transform" }}
      >
        {/* 미디어 영역 - 클릭 시 상세페이지 이동 */}
        <div
          className="relative flex-1 overflow-hidden bg-neutral-900 flex items-center justify-center cursor-pointer"
          onClick={handleNavigateDetail}
        >
          {!thumbnail ? (
            <div className="text-white text-xs opacity-50">
              미디어를 불러올 수 없습니다.
            </div>
          ) : thumbnail.type === "VIDEO" && thumbnail.mediaUrl ? (
            <VideoPlayer
              src={normalizeUrl(thumbnail.mediaUrl)}
              type={thumbnail.mediaUrl.endsWith(".m3u8") ? "m3u8" : "mp4"}
              playing={inView}
              muted={true}
            />
          ) : (
            <img
              src={normalizeUrl(thumbnail.mediaUrl)}
              alt={data.title}
              className="w-full h-full object-contain overflow-hidden"
              onError={(e) => {
                const categoryName = data.category?.name || "";
                const fallback = isAuction ? BuyIcon : (categoryName.includes("살") ? BuyIcon : ByeIcon);
                handleImgError(e, fallback);
              }}
            />
          )}

          {/* 상단 카테고리 오버레이 */}
          <div className="absolute top-4 right-4">
            <span className="px-3 py-1 bg-primary-accent/70 backdrop-blur-sm rounded-full text-xs text-white font-medium">
              {data.category?.name || "기타"}
            </span>
          </div>
        </div>

        <div
          className="bg-linear-to-t text-left from-neutral-900 via-neutral-900/95 to-transparent text-white px-4 pb-4 mt-2 relative z-10 space-y-2"
        >
          {/* 작성자 프로필 */}
          <Link
            to={`/user/${writer.userId}`}
            className="flex items-center gap-2 w-fit group/profile"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={normalizeUrl(writer.profileImage, "/icons/user/defaultProfile.svg")}
              alt={writer.nickname}
              className="w-8 h-8 rounded-full object-cover bg-neutral-700 group-hover/profile:opacity-80 transition-opacity"
              onError={handleAvatarError}
            />
            <span className="font-semibold text-base group-hover/profile:underline">
              {writer?.nickname || "사용자"}
            </span>
          </Link>

          <div className="px-2">
            {/* 제목 */}
            <h2 className="text-xl font-bold line-clamp-2">{data.title}</h2>

            {/* 설명/내용 */}
            <p className="text-base text-gray-300 line-clamp-2">
              {isAuction ? auctionData?.description : boardData?.content}
            </p>
          </div>

          {/* Auction: 시작 시간 & 시작가 / Board: 작성 시간 */}
          <div className="w-full flex items-center gap-3 px-2">
            {isAuction && auctionData ? (
              <div className="flex flex-col w-full justify-center items-center">
                <p className="text-sm text-gray-400 flex gap-1 items-center">
                  <img src="/icons/common/dateIcon.svg" alt="calendar icon" />
                  {formatOpenAt(auctionData.openAt)}
                </p>
                <p className="text-2xl font-bold text-red-400">
                  {auctionData.startPrice.toLocaleString()}원
                </p>
              </div>
            ) : (
              boardData && (
                <p className="text-sm text-gray-400">
                  {new Date(boardData.createdAt)
                    .toLocaleString("ko-KR", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })
                    .replace(",", "")}
                </p>
              )
            )}
          </div>
        </div>

        {/* 하단 CTA / 투표 영역 */}
        <div className="px-4 pb-4 bg-neutral-900">
          {isAuction && auctionData ? (
            // Auction: 상태에 따른 버튼
            <Button
              size="md"
              className="rounded-xl font-bold"
              variant={
                auctionData.status === "PROGRESS" ||
                  auctionData.status === "OPENED"
                  ? "primary"
                  : isReminded
                    ? "default"
                    : "primary"
              }
              onClick={() => {
                if (
                  auctionData.status === "PROGRESS" ||
                  auctionData.status === "OPENED"
                ) {
                  navigate(`/auction/detail/${auctionData.id}`);
                } else {
                  handleReminder();
                }
              }}
            >
              {auctionData.status === "PROGRESS" ||
                auctionData.status === "OPENED" ? (
                "입장하기"
              ) : isReminded ? (
                <div className="flex justify-center items-center gap-1">
                  <BellIcon /> 알림 신청 완료
                </div>
              ) : (
                <div className="flex justify-center items-center gap-1">
                  <BellIcon /> 알림 신청
                </div>
              )}
            </Button>
          ) : (
            // Board: 투표 영역 (비율 반영 디자인)
            boardData &&
            boardVoteData && (
              <div className="w-full flex h-16 rounded-lg overflow-hidden border border-white/10">
                {/* 찬성 버튼 영역 */}
                <button
                  onClick={() => handleVote(true)}
                  style={{
                    flex: boardVoteData.myChoice !== null ? agreePct : 1,
                    minWidth: boardVoteData.myChoice !== null ? "40px" : "auto",
                  }}
                  className={`flex flex-col items-center justify-center gap-1 transition-all ${boardVoteData.myChoice === true
                    ? "bg-pros-color text-white"
                    : "bg-white text-pros-color"
                    }`}
                >
                  <ThumbsUpIcon state={getIconState(true)} />
                  {boardVoteData.myChoice !== null && (
                    <span className="text-xs font-bold">{agreePct}%</span>
                  )}
                </button>

                {/* 중앙 구분선 */}
                <div className="w-px bg-neutral-200 shrink-0" />

                {/* 반대 버튼 영역 */}
                <button
                  onClick={() => handleVote(false)}
                  style={{
                    flex: boardVoteData.myChoice !== null ? disagreePct : 1,
                    minWidth: boardVoteData.myChoice !== null ? "40px" : "auto",
                  }}
                  className={`flex flex-col items-center justify-center gap-1 transition-all ${boardVoteData.myChoice === false
                    ? "bg-cons-color text-white"
                    : "bg-white text-cons-color"
                    }`}
                >
                  <ThumbsDownIcon state={getIconState(false)} />
                  {boardVoteData.myChoice !== null && (
                    <span className="text-xs font-bold">{disagreePct}%</span>
                  )}
                </button>
              </div>
            )
          )}
        </div>

        {/* 우측 액션 버튼 사이드바 */}
        <div className="absolute right-3 bottom-1/5 lg:-right-18 lg:bottom-36 flex flex-col gap-5 items-center z-10">
          {/* 찜하기/좋아요 (Auction만 표시) */}
          {isAuction && (
            <div className="flex flex-col items-center gap-1">
              <LikeButton
                active={isLiked}
                onToggle={handleLike}
                size={48}
                className="w-13 h-13 bg-white/10 lg:bg-black/10 hover:scale-105"
              />
              <span className="text-sm text-white lg:text-grayscale-strong font-semibold">
                찜
              </span>
            </div>
          )}

          {/* 공유 */}
          <div className="flex flex-col items-center gap-1">
            <LinkButton
              title={data.title}
              url={
                isAuction
                  ? `${window.location.origin}/auction/detail/${auctionData?.id}`
                  : `${window.location.origin}/board/detail/${boardData?.boardId}`
              }
              imgSize="size-10"
              className="w-13 h-13 rounded-full bg-white/10 lg:bg-black/10 flex items-center justify-center text-white lg:text-grayscale-strong transition-all hover:scale-105"
            />
            <span className="text-sm text-white lg:text-grayscale-strong font-semibold">
              공유
            </span>
          </div>

          {/* 신선도 (Auction 전용) */}
          {isAuction && (
            <div className="flex flex-col items-center gap-1">
              <div className="w-13 h-13 rounded-full bg-white/10 lg:bg-black/10 flex flex-col items-center justify-center text-primary-accent lg:text-secondary-accent">
                <span className="text-base font-bold">
                  {auctionData?.freshness}
                </span>
              </div>
              <span className="text-sm text-white lg:text-grayscale-strong font-semibold">
                신선도
              </span>
            </div>
          )}
        </div>
      </section>
    );
  }
);

export default memo(SnapContent);
