import { useMemo, useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

import MyMoneyCard from "../../../components/user/MyMoneyCard";
import WithdrawModal from "./MoneyWithdrawModal";
import useIsApp from "../../user/UserPageApp";
import useAuthStore from "../../../store/auth/useAuthStore";
import { getUserBalance } from "../../../service/core/balance/fetchUserBalance";
import type { UserBalanceItemType, BalanceType } from "../../../type/core/balance/userBalanceResType";

type Tab = "all" | "income" | "expense";

type MoneyLog = {
  id: string;
  date: string; // YYYY.MM.DD
  time: string; // HH:MM
  title: string;
  type: "income" | "expense";
  rawType: BalanceType;
  amount: number;
  balanceAfter: number;
};

const formatKrw = (n: number) => n.toLocaleString("ko-KR") + "원";

const formatDate = (iso: string) => {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${min}`;
};

const getBalanceTypeLabel = (type: BalanceType) => {
  switch (type) {
    case "CHARGE":
      return "충전";
    case "BID":
      return "구매";
    case "SETTLEMENT":
      return "판매"; // 정산 = 판매 수익
    case "WITHDRAW":
      return "인출";
    default:
      return "";
  }
};

export default function MoneyDetailPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const observerRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();
  const { userInfo } = useAuthStore();
  const balance = userInfo?.balance ?? 0;
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("all");

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["balanceHistory"],
    queryFn: ({ pageParam }) => getUserBalance(pageParam, 20),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.cursor.hasNext ? lastPage.cursor.nextCursorId : undefined,
  });

  // Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.5 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Convert and Calculate balanceAfter
  const allLogs = useMemo(() => {
    if (!data) return [];

    // Flatten contents (descending order)
    const rawItems: UserBalanceItemType[] = data.pages.flatMap((page) => page.contents);

    // Calculate balanceAfter starting from the current balance (most recent item)
    let currentTotal = balance;
    const mapped: MoneyLog[] = rawItems.map((item) => {
      // API에서 부호가 포함되어 오므로 (인출 시 -5000), 0보다 큰 경우를 수입으로 간주
      const isIncome = item.amount >= 0;
      const logItem: MoneyLog = {
        id: String(item.id),
        date: formatDate(item.createdAt),
        time: formatTime(item.createdAt),
        title: item.description,
        type: isIncome ? "income" : "expense",
        rawType: item.balanceType,
        amount: item.amount,
        balanceAfter: currentTotal,
      };

      // 히스토리 역순 계산: 
      // 이전 잔액 = 현재 잔액 - (현재 변동분)
      currentTotal = currentTotal - item.amount;

      return logItem;
    });

    return mapped;
  }, [data, balance]);

  const filtered = useMemo(() => {
    if (tab === "all") return allLogs;
    return allLogs.filter((l) => l.type === tab);
  }, [allLogs, tab]);

  // ✅ URL에 withdraw=1이면 모달 오픈
  useEffect(() => {
    const shouldOpen = searchParams.get("withdraw") === "1";
    if (shouldOpen) {
      setWithdrawOpen(true);
    }
  }, [searchParams]);

  const closeWithdraw = () => {
    setWithdrawOpen(false);
    const next = new URLSearchParams(searchParams);
    next.delete("withdraw");
    setSearchParams(next, { replace: true });
  };

  const handleWithdrawClick = () => {
    if (isApp) {
      navigate("/money/withdraw");
      return;
    }
    if (location.pathname === "/money") {
      const next = new URLSearchParams(searchParams);
      next.set("withdraw", "1");
      setSearchParams(next, { replace: true });
      return;
    }
    navigate("/money?withdraw=1");
  };

  const handleChargeClick = () => {
    navigate("/money/charge");
  };

  return (
    <div className={isApp ? "" : "space-y-6"}>
      <section
        className={
          isApp
            ? "mx-6 mb-6 p-4 rounded-lg border border-grayscale-light"
            : "rounded-lg border border-grayscale-light bg-white p-6"
        }
      >
        <MyMoneyCard
          money={balance}
          view={isApp ? "app" : "web"}
          onWithdraw={handleWithdrawClick}
          onCharge={handleChargeClick}
          showDetailArrow={false}
        />
      </section>

      <section
        className={
          isApp
            ? "bg-white"
            : "rounded-lg border border-grayscale-light bg-white p-6"
        }
      >
        <div className={isApp ? "px-4 pt-4" : ""}>
          <h2 className="text-lg text-left font-semibold">머니 사용 내역</h2>

          <div className="mt-4 flex border-b border-gray-200 text-sm">
            <TabButton active={tab === "all"} onClick={() => setTab("all")}>
              전체
            </TabButton>
            <TabButton
              active={tab === "income"}
              onClick={() => setTab("income")}
            >
              수입
            </TabButton>
            <TabButton
              active={tab === "expense"}
              onClick={() => setTab("expense")}
            >
              지출
            </TabButton>
          </div>
        </div>

        <div className={isApp ? "px-4 pb-6" : "mt-2"}>
          {isLoading ? (
            <div className="py-24 text-center text-gray-400">불러오는 중...</div>
          ) : (
            <>
              <MoneyLogList items={filtered} />
              {/* Sentinel */}
              <div ref={observerRef} className="h-10 flex items-center justify-center">
                {isFetchingNextPage && (
                  <span className="text-gray-400 text-sm">더 불러오는 중...</span>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {!isApp && (
        <WithdrawModal
          isOpen={withdrawOpen}
          onClose={closeWithdraw}
          balance={balance}
          onWithdrawSuccess={() => {
            // 인출 성공 시 쿼리 무효화 (내역 동기화)
            queryClient.invalidateQueries({ queryKey: ["balanceHistory"] });
            // URL 파라미터 제거 (새로고침 시 재오픈 방지)
            const next = new URLSearchParams(searchParams);
            next.delete("withdraw");
            setSearchParams(next, { replace: true });
          }}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "relative flex-1 py-3 text-center",
        active ? "font-semibold text-black" : "text-gray-400",
      ].join(" ")}
    >
      {children}
      {active && (
        <span className="absolute bottom-0 left-10 right-10 h-0.5 bg-primary-accent" />
      )}
    </button>
  );
}

function MoneyLogList({ items }: { items: MoneyLog[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, MoneyLog[]>();
    for (const it of items) {
      if (!m.has(it.date)) m.set(it.date, []);
      m.get(it.date)!.push(it);
    }
    return Array.from(m.entries());
  }, [items]);

  return (
    <div className="divide-y divide-gray-100">
      {groups.map(([date, rows]) => (
        <div key={date} className="text-left py-4">
          <div className="text-xs text-gray-400 pb-3">{date}</div>

          <div className="mt-2 space-y-3">
            {rows.map((r) => {
              return (
                <div key={r.id} className="flex items-start justify-between">
                  <div className="flex">
                    <span className={`text-sm font-semibold mr-2`}>
                      {getBalanceTypeLabel(r.rawType)}
                    </span>
                    <div>
                      <div className="text-sm text-gray-800 truncate break-all">
                        {r.title}
                      </div>
                      <div className="mt-1 text-xs text-gray-400">{r.time}</div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-4">
                    <div
                      className={[
                        "text-sm font-semibold",
                        r.type === "income"
                          ? "text-primary-accent"
                          : "text-gray-800",
                      ].join(" ")}
                    >
                      {r.amount > 0 ? "+ " : ""}
                      {formatKrw(r.amount)}
                    </div>
                    <div className="mt-1 text-xs text-gray-400">
                      {formatKrw(r.balanceAfter)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {items.length === 0 && (
        <div className="py-10 text-center text-sm text-gray-400">
          내역이 없습니다.
        </div>
      )}
    </div>
  );
}
