import { useMemo, useState, useEffect } from "react";
import { useInView } from "react-intersection-observer";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import { getAuctionList } from "../../service/auction/auctions/fetchAuctionList";
import useAuthStore from "../../store/auth/useAuthStore";
import CategoryButton from "../../components/buttons/CategoryButton";
import useCategories from "../../hooks/useCategories";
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

  // 상태 필터 (탭)
  const [tab, setTab] = useState<AuctionStatus>("ready");

  // 카테고리 필터 (다중 선택)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);

  // 카테고리 섹션 접기/펼치기
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(true);

  // 정렬 기준 (마감 임박순 / 최신 등록순)
  const [sortBy, setSortBy] = useState<'SOON' | 'LATEST'>('SOON');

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
    queryKey: ["auctionList", tab, selectedCategoryIds, sortBy],
    queryFn: ({ pageParam }) => {
      // pageParam이 객체인 경우와 숫자인 경우(기존 호환) 모두 처리
      const param = pageParam as { cursorId?: number; cursorValue?: string } | number | undefined;
      const cursorId = typeof param === 'number' ? param : param?.cursorId;
      const cursorValue = typeof param === 'object' ? param.cursorValue : undefined;

      return getAuctionList({
        isUser: userType === "User",
        status: tab,
        categoryIds:
          selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined,
        size: 20,
        cursorId: cursorId ?? undefined, // null -> undefined 변환
        cursorValue,
        by: sortBy
      });
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => {
      if (!lastPage.cursor?.hasNext) return undefined;
      
      const nextCursorId = lastPage.cursor.nextCursorId;
      
      // 정렬 기준에 따라 다른 cursorValue 사용
      const lastItem = lastPage.contents[lastPage.contents.length - 1];
      const nextCursorValue = sortBy === 'SOON' ? lastItem?.endAt : lastItem?.createdAt;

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
        {/* 카테고리 섹션 */}
        <div className="px-4 md:px-6 lg:px-6 pt-9 pb-4">
          <div className="flex items-start justify-between gap-4">
            {/* 카테고리들 */}
            <div 
              className={`flex flex-wrap gap-1 transition-all duration-300 overflow-hidden ${
                isCategoryExpanded ? 'max-h-[500px]' : 'max-h-[33px]'
              }`}
            >
              <CategoryButton
                label="전체"
                active={selectedCategoryIds.length === 0}
                onClick={() => setSelectedCategoryIds([])}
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
                  />
                );
              })}
            </div>
            
            {/* 더보기/접기 버튼 */}
            {categories && categories.length > 0 && (
              <button
                onClick={() => setIsCategoryExpanded(!isCategoryExpanded)}
                className="shrink-0 flex items-center gap-1 pt-1.5 text-xs font-medium text-gray-400 hover:text-gray-800 transition whitespace-nowrap"
              >
                <span>{isCategoryExpanded ? "접기" : "더보기"}</span>
                <span className="text-[8px]">
                  {isCategoryExpanded ? "▲" : "▼"}
                </span>
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-col md:flex-row md:justify-between gap-3 md:gap-0 px-4 md:px-6 lg:px-6 lg:max-w-6xl">
          {/* 첫 줄: 탭 */}
          <div className="inline-flex items-center bg-gray-100 rounded-lg p-1 overflow-x-auto overflow-y-hidden scrollbar-hide w-fit">
            {TABS.map((t) => {
              const active = t.key === tab;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={[
                    "px-4 py-1.5 text-sm font-semibold transition shrink-0 rounded-md",
                    active
                      ? "bg-white text-black shadow-xs"
                      : "text-gray-500 hover:text-gray-700"
                  ].join(" ")}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
          
          {/* 둘째 줄: 정렬 + 등록 버튼 */}
          <div className="flex items-center gap-4 justify-end">
            {/* 정렬 드롭다운 */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'SOON' | 'LATEST')}
              className="h-8 px-1 text-xs font-semibold bg-white cursor-pointer hover:border-gray-300 transition shrink-0"
            >
              <option value="SOON">마감 임박순</option>
              <option value="LATEST">최신 등록순</option>
            </select>
            {userType === "User" && (
              <button
                type="button"
                onClick={() => navigate("/auction/upload")}
                className="rounded-lg border-1 border-grayscale-light px-5 py-2 text-sm font-extrabold bg-white hover:text-primary-accent transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span className="text-base font-bold">+</span>
                <span>경매 등록</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 리스트 영역만 max-width */}
      <main className="w-full md:px-6 lg:px-6 lg:max-w-6xl">
        <section className="mt-12">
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
              <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-x-3.5 gap-y-10 lg:grid-cols-4">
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
