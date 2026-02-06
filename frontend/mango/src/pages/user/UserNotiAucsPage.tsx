import { useEffect, useMemo } from "react";
import useIsApp from "./UserPageApp";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import {
  type InfiniteData,
  useInfiniteQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  deleteAuctionReminder,
  getAuctionReminderList,
  postAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import { useInView } from "react-intersection-observer";
import type {
  AuctionReminderListType,
  ContentType,
} from "../../type/auction/auctions/auctionListType";

export default function UserNotiAucPage() {
  const isApp = useIsApp(768);
  const queryClient = useQueryClient();
  const { ref, inView } = useInView();

  const { data, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ["auctionReminders"],
    queryFn: ({ pageParam }) =>
      getAuctionReminderList({ cursorId: pageParam || undefined }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.cursor.hasNext ? lastPage.cursor.nextCursorId : undefined,
  });

  const list = useMemo(() => {
    return data?.pages.flatMap((page) => page.contents) || [];
  }, [data]);

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const handleToggleAlarm = async (item: ContentType) => {
    // 낙관적 업데이트: UI를 먼저 변경
    queryClient.setQueryData<InfiniteData<AuctionReminderListType>>(
      ["auctionReminders"],
      (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            contents: page.contents.map((content) => {
              if (content.auction.id === item.id) {
                return {
                  ...content,
                  auction: {
                    ...content.auction,
                    isReminder: !content.auction.isReminder,
                    reminderCount: content.auction.isReminder
                      ? content.auction.reminderCount - 1
                      : content.auction.reminderCount + 1,
                  },
                };
              }
              return content;
            }),
          })),
        };
      },
    );

    try {
      if (item.isReminder) {
        await deleteAuctionReminder(item.id);
      } else {
        await postAuctionReminder(item.id);
      }
      // 성공 시 아무것도 하지 않음 (이미 UI 업데이트됨)
      // 사용자 요청: "새로고침했을 때 해당 상태가 업데이트되게 해줘" -> 즉, 리스트에서 바로 사라지지 않음
    } catch (error) {
      console.error(error);
      alert("오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
      // 실패 시 롤백 (Invalidate하여 원래 상태로 복구)
      queryClient.invalidateQueries({ queryKey: ["auctionReminders"] });
    }
  };

  const handleToggleLike = async (item: ContentType) => {
    // 낙관적 업데이트
    queryClient.setQueryData<InfiniteData<AuctionReminderListType>>(
      ["auctionReminders"],
      (oldData) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          pages: oldData.pages.map((page) => ({
            ...page,
            contents: page.contents.map((content) => {
              if (content.auction.id === item.id) {
                return {
                  ...content,
                  auction: {
                    ...content.auction,
                    isLiked: !content.auction.isLiked,
                    likeCount: content.auction.isLiked
                      ? content.auction.likeCount - 1
                      : content.auction.likeCount + 1,
                  },
                };
              }
              return content;
            }),
          })),
        };
      },
    );

    try {
      if (item.isLiked) {
        await deleteAuctionLike(item.id);
      } else {
        await postAuctionLike(item.id);
      }
    } catch (error) {
      console.error(error);
      queryClient.invalidateQueries({ queryKey: ["auctionReminders"] });
    }
  };

  return (
    <div className="w-full overflow-x-hidden">
      {!isApp && (
        <h1 className="mb-6 text-2xl text-left font-extrabold text-black">
          알림 신청한 경매
        </h1>
      )}

      {list.length === 0 ? (
        <div className="py-24 text-center text-gray-400">
          알림 신청한 경매가 없습니다.
        </div>
      ) : (
        <div className="md:px-4 lg:px-0">
          <div className="flex flex-col md:rounded-lg border border-grayscale-light bg-white overflow-hidden divide-y divide-grayscale-light">
            {list.map((reminderItem) => {
              // API 응답 구조: contents: [{ auction: {...}, ... }]
              const item = reminderItem.auction;

              return (
                <div
                  key={reminderItem.auctionReminderId}
                  className="min-w-0"
                >
                  <AuctionItemCard
                    item={item}
                    variant="list"
                    hideStatus
                    onSetAlarm={() => handleToggleAlarm(item)}
                    onToggleLike={() => handleToggleLike(item)}
                  />
                </div>
              );
            })}
          </div>
          {/* Infinite Scroll Sentinel */}
          <div ref={ref} className="h-4" />
        </div>
      )}
    </div>
  );
}
