import { useMemo, useState, useEffect } from "react";
import { useInView } from "react-intersection-observer";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import { getAuctionList } from "../../service/auction/auctions/fetchAuctionList";
import useAuthStore from "../../store/auth/useAuthStore";
import CategoryButton from "../../components/buttons/CategoryButton";
import useCategories from "../../hooks/useCategories";
import useDragScroll from "../../hooks/useDragScroll";
import type {
  AuctionListType,
  ContentType,
} from "../../type/auction/auctions/auctionListType";
// import emptyImage from "../../assets/thumbnail/emptyImage.png";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import {
  deleteAuctionReminder,
  postAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

type AuctionStatus = "ready" | "opened" | "progress" | "past";

const TABS: { key: AuctionStatus; label: string }[] = [
  { key: "ready", label: "경매 예정" },
  { key: "opened", label: "경매 임박" },
  { key: "progress", label: "경매 중" },
  { key: "past", label: "지난 경매" },
];


export default function AuctionListPage() {
  const navigate = useNavigate();
  const { userType } = useAuthStore();
  const { categories } = useCategories();
  const dragScroll = useDragScroll();

  // 상태 필터 (탭)
  const [tab, setTab] = useState<AuctionStatus>("ready");

  // 카테고리 필터 (다중 선택)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);

  // 모바일 여부 체크
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const queryClient = useQueryClient();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: loading,
    isError,
    error,
  } = useInfiniteQuery<
    AuctionListType,
    Error,
    ContentType[],
    any[],
    number | { cursorId: number | null; cursorValue?: string } | undefined
  >({
    queryKey: ["auctionList", tab, selectedCategoryIds],
    queryFn: ({ pageParam }) => {
      // pageParam이 객체인 경우와 숫자인 경우(기존 호환) 모두 처리
      const param = pageParam as { cursorId?: number; cursorValue?: string } | number | undefined;
      const cursorId = typeof param === 'number' ? param : param?.cursorId;
      const cursorValue = typeof param === 'object' ? param.cursorValue : undefined;

      // TODO: 현재 UI엔 정렬 선택이 없고 기본 'SOON' (User requirement)
      // 만약 정렬 기능이 추가된다면 by State를 추가해야 함.
      // 여기서는 User 요구사항대로 기본 동작(SOON)에 맞춰 구현.
      return getAuctionList({
        isUser: userType === "User",
        status: tab,
        categoryIds:
          selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined,
        size: 20,
        cursorId: cursorId ?? undefined, // null -> undefined 변환
        cursorValue,
        by: 'SOON'
      });
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage.cursor?.hasNext) return undefined;
      
      const nextCursorId = lastPage.cursor.nextCursorId;
      
      // SOON 정렬일 경우 endAt을 cursorValue로 사용
      // 마지막 아이템의 endAt 가져오기
      const lastItem = lastPage.contents[lastPage.contents.length - 1];
      const nextCursorValue = lastItem?.endAt;

      return { cursorId: nextCursorId, cursorValue: nextCursorValue };
    },
    select: (data) => data.pages.flatMap((page) => page.contents),
  });

  const { ref: inViewRef } = useInView({
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
  });

  const list = useMemo(() => {
    return data || [];
  }, [data]);

  const handleToggleLike = async (item: ContentType) => {
    try {
      if (item.isLiked) {
        await deleteAuctionLike(item.id);
      } else {
        await postAuctionLike(item.id);
      }
      queryClient.invalidateQueries({ queryKey: ["auctionList"] });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSetAlarm = async (item: ContentType) => {
    try {
      if (item.isReminder) {
        await deleteAuctionReminder(item.id);
      } else {
        await postAuctionReminder(item.id);
      }
      queryClient.invalidateQueries({ queryKey: ["auctionList"] });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full flex flex-col items-center lg:pb-12">
      {/* 탭은 전체 폭 기준 */}
      <div className="w-full lg:max-w-6xl">
        <div 
          {...dragScroll}
          className="flex gap-2 p-4 overflow-x-auto overflow-y-hidden scrollbar-hide md:px-8 lg:px-18 lg:block cursor-grab active:cursor-grabbing"
        >
          {/* "전체" 카테고리 버튼 추가 가능 */}
          <CategoryButton
            label="전체"
            active={selectedCategoryIds.length === 0}
            onClick={() => setSelectedCategoryIds([])}
            className="shrink-0 lg:m-1"
          />
          {categories?.map((category) => {
            const isSelected = selectedCategoryIds.includes(category.id);
            return (
              <CategoryButton
                key={category.id}
                label={category.name}
                active={isSelected}
                onClick={() => {
                  if (isSelected) {
                    setSelectedCategoryIds((prev) =>
                      prev.filter((id) => id !== category.id),
                    );
                  } else {
                    setSelectedCategoryIds((prev) => [...prev, category.id]);
                  }
                }}
                className="shrink-0 lg:m-1"
              />
            );
          })}
        </div>
        <div className="flex justify-between px-4 md:px-12 lg:px-24 lg:max-w-6xl">
          <div className="flex items-center gap-3 overflow-x-auto overflow-y-hidden scrollbar-hide">
            {TABS.map((t) => {
              const active = t.key === tab;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={[
                    "h-7 rounded-full px-4 text-sm font-semibold transition shrink-0",
                    active
                      ? "bg-yellow-300 text-black"
                      : "bg-white text-black border border-gray-200 hover:bg-gray-50",
                  ].join(" ")}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          {userType === "User" && (
            <button
              type="button"
              onClick={() => navigate("/auction/upload")}
              className="rounded-full whitespace-nowrap text-primary-accent px-4 py-2 text-sm font-extrabold cursor-pointer"
            >
              경매 등록
            </button>
          )}
        </div>
      </div>

      {/* 리스트 영역만 max-width */}
      <main className="w-full md:px-12 lg:px-12 lg:max-w-6xl">
        <section className="mt-8">
          {loading && (
            <div className="py-24 text-center text-sm text-grayscale-dark/60">
              불러오는 중...
            </div>
          )}

          {!loading && isError && (
            <div className="py-24 text-center text-sm text-red-500">
              {(error as any)?.message || "목록을 불러오지 못했습니다."}
            </div>
          )}

          {!loading && !isError && list.length === 0 ? (
            <div className="py-24 text-center text-gray-400">
              해당 상태의 경매가 없습니다.
            </div>
          ) : (
            !loading &&
            !isError && (
              <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4">
                {list.map((item) => (
                  <AuctionItemCard
                    key={item.id}
                    item={item}
                    onToggleLike={() => handleToggleLike(item)}
                    onSetAlarm={() => handleSetAlarm(item)}
                    onJoin={(item) => navigate(`/auction/detail/${item.id}`)}
                    variant={isMobile ? "list" : "card"}
                  />
                ))}
              </div>
            )
          )}
        </section>

        {/* Infinite Scroll Trigger */}
        <div
          ref={inViewRef}
          className="h-10 w-full flex items-center justify-center mt-6"
        >
          {isFetchingNextPage && (
            <div className="text-sm text-grayscale-dark/50">
              더 불러오는 중...
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
