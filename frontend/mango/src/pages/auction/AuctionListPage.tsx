import { useEffect, useMemo, useState } from "react";
import AuctionItemCard from "../../components/auction/AuctionItemCard";
import { getAuctionList } from "../../service/auction/auctions/fetchAuctionList";
import useAuthStore from "../../store/auth/useAuthStore";
import CategoryButton from "../../components/buttons/CategoryButton";
import useCategories from "../../hooks/useCategories";
import type {
  AuctionListType,
  ContentType,
} from "../../type/auction/auctions/auctionListType";
// import emptyImage from "../../assets/thumbnail/emptyImage.svg";
import {
  deleteAuctionLike,
  postAuctionLike,
} from "../../service/auction/auctions/fetchAuctionLike";
import {
  deleteAuctionReminder,
  postAuctionReminder,
} from "../../service/auction/auctions/fetchAuctionReminder";
import { useNavigate } from "react-router-dom";

type AuctionStatus = "ready" | "opened" | "progress" | "expired";

const TABS: { key: AuctionStatus; label: string }[] = [
  { key: "ready", label: "경매 예정" },
  { key: "opened", label: "경매 임박" },
  { key: "progress", label: "경매 중" },
  { key: "expired", label: "지난 경매" },
];

const minutesDiff = (iso: string) => {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.floor(ms / 60000);
};

const formatSoonText = (iso: string) => {
  const m = minutesDiff(iso);
  // if (m <= 0) return "곧 시작";
  const h = Math.floor(m / 60);
  const mm = m % 60;
  if (h <= 0) return `임박 · ${mm}분`;
  return `임박 · ${h}시간 ${mm}분`;
};

const formatScheduledText = (iso: string) => {
  const d = new Date(iso);
  const hh = d.getHours();
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `오늘 ${hh}:${mm}`;
};

interface AuctionItemWithTime extends ContentType {
  timeText?: string;
}

export default function AuctionListPage() {
  const navigate = useNavigate();
  const { userType } = useAuthStore();
  const { categories } = useCategories();

  const [auctionList, setAuctionList] = useState<AuctionListType>();

  // 상태 필터 (탭)
  const [tab, setTab] = useState<AuctionStatus>("ready");

  // 카테고리 필터 (다중 선택)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);

  const list = useMemo(() => {
    // API에서 이미 필터링되어 오지만, 추가적인 클라이언트 사이드 가공이 필요한 경우 처리
    // 현재 구조에서는 API가 status별로 데이터를 주므로 그대로 사용하거나 매핑만 수행
    if (!auctionList?.contents) return [];

    const all = auctionList.contents;

    // 매핑: API ContentType -> Component AuctionItem
    return all.map((c): AuctionItemWithTime => {
      // 시간 관련 텍스트 처리
      let timeText = "";
      // API openAt field
      if (tab === "opened") {
        timeText = c.openAt;
      } else if (tab === "ready") {
        timeText = formatScheduledText(c.openAt);
      } else if (tab === "progress") {
        // 진행중일 때 남은시간? AuctionItemCard 내부에서 endAt으로 처리함
      }

      // Return object compatible with new AuctionItem (extends ContentType)
      return {
        ...c,
        timeText,
      };
    });
  }, [auctionList, tab]);

  const fetchList = async () => {
    try {
      // 카테고리 선택 시 배열로 전달
      const categoryIds =
        selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined;

      const response = await getAuctionList({
        isUser: userType === "User",
        status: tab, // 탭 상태를 API status로 전달
        categoryIds,
        size: 20, // 일단 넉넉하게
      });
      setAuctionList(response);
    } catch (err) {
      console.log(err);
      setAuctionList(undefined);
    }
  };

  useEffect(() => {
    fetchList();
  }, [tab, selectedCategoryIds, userType]); // 필터 변경 시 재요청

  const handleToggleLike = async (item: ContentType) => {
    try {
      if (item.isLiked) {
        // Use isLiked
        await deleteAuctionLike(item.id);
      } else {
        await postAuctionLike(item.id);
      }
      // 리스트 갱신 (또는 낙관적 업데이트)
      // 간단하게 리스트 다시 불러오기
      fetchList();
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
      fetchList();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full flex flex-col items-center lg:pb-12">
      {/* 탭은 전체 폭 기준 */}
      <div className="w-full lg:max-w-6xl">
        <div className="flex gap-2 p-4 overflow-x-auto overflow-y-hidden scrollbar-hide md:px-8 lg:px-18 lg:block">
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
              className="rounded-full whitespace-nowrap text-primary-accent px-4 py-2 text-sm font-extrabold"
            >
              글쓰기
            </button>
          )}
        </div>
      </div>

      {/* 리스트 영역만 max-width */}
      <main className="w-full md:px-12 lg:px-12 lg:max-w-6xl">
        <section className="mt-8">
          {list.length === 0 ? (
            <div className="py-24 text-center text-gray-400">
              해당 상태의 경매가 없습니다.
            </div>
          ) : (
            <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-4">
              {list.map((item) => (
                <AuctionItemCard
                  key={item.id}
                  item={item}
                  onToggleLike={() => handleToggleLike(item)}
                  onSetAlarm={() => handleSetAlarm(item)}
                  openedCountdownText={item.timeText}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
