import { useMemo, useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import MyMoneyCard from "../../../components/user/MyMoneyCard";
import WithdrawModal from "./MoneyWithdrawModal";
import useIsApp from "../../user/UserPageApp";

type Tab = "all" | "income" | "expense";

type MoneyLog = {
  id: string;
  date: string; // YYYY.MM.DD
  time: string; // HH:MM
  title: string;
  type: "income" | "expense";
  amount: number; // 항상 양수로 보관
  balanceAfter: number;
};

const formatKrw = (n: number) => n.toLocaleString("ko-KR") + "원";

import useAuthStore from "../../../store/auth/useAuthStore";

export default function MoneyDetailPage() {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const { userInfo } = useAuthStore();
  // Sync balance with store or default to 0
  const balance = userInfo?.balance ?? 0;
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const [tab, setTab] = useState<Tab>("all");

  // 더미 내역
  const logs: MoneyLog[] = useMemo(
    () => [
      {
        id: "1",
        date: "2026.01.16",
        time: "13:25",
        title: "귀여운 텀블러 팝니다...구매",
        type: "expense",
        amount: 14342,
        balanceAfter: 34524,
      },
      {
        id: "2",
        date: "2026.01.16",
        time: "11:54",
        title: "이건진짜 짱이에요...판매",
        type: "income",
        amount: 15350,
        balanceAfter: 48866,
      },
      {
        id: "3",
        date: "2026.01.15",
        time: "22:10",
        title: "물건 빠르게 처분합니다...구매",
        type: "expense",
        amount: 14342,
        balanceAfter: 34524,
      },
    ],
    [],
  );

  const filtered = useMemo(() => {
    if (tab === "all") return logs;
    return logs.filter((l) => l.type === tab);
  }, [logs, tab]);

  // ✅ 웹: URL에 withdraw=1이면 모달 오픈
  useEffect(() => {
    if (isApp) return;
    const shouldOpen = searchParams.get("withdraw") === "1";
    setWithdrawOpen(shouldOpen);
  }, [isApp, searchParams]);

  // ✅ 웹: 모달 닫을 때 withdraw 파라미터 제거
  const closeWithdraw = () => {
    setWithdrawOpen(false);
    const next = new URLSearchParams(searchParams);
    next.delete("withdraw");
    setSearchParams(next, { replace: true });
  };

  // ✅ 인출 버튼 클릭 동작 (요구사항 그대로)
  const handleWithdrawClick = () => {
    if (isApp) {
      // 앱은 인출 페이지로
      navigate("/money/withdraw");
      return;
    }

    // 웹: 현재가 /money면 이동 없이 모달만
    if (location.pathname === "/money") {
      const next = new URLSearchParams(searchParams);
      next.set("withdraw", "1");
      setSearchParams(next, { replace: true });
      return;
    }

    // 웹: 다른 페이지면 /money로 이동하면서 모달 오픈
    navigate("/money?withdraw=1");
  };

  const handleChargeClick = () => {
    // TODO: 충전 연결
    navigate("/money/charge");
  };

  return (
    <div className={isApp ? "" : "space-y-6"}>
      {/* 상단 머니 카드 */}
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

      {/* 사용 내역 */}
      <section
        className={
          isApp
            ? "bg-white"
            : "rounded-lg border border-grayscale-light bg-white p-6"
        }
      >
        <div className={isApp ? "px-4 pt-4" : ""}>
          <h2 className="text-lg text-left font-semibold">머니 사용 내역</h2>

          {/* 탭 */}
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
          <MoneyLogList items={filtered} />
        </div>
      </section>

      {/* 웹 전용 인출 모달 */}
      {!isApp && (
        <WithdrawModal
          isOpen={withdrawOpen}
          onClose={closeWithdraw}
          balance={balance}
          onWithdrawSuccess={() => {
            // In real app, we should refetch or update store
            // For now, let's just trigger a re-mount or assume MoneyLayout re-fetches
            // Or better, let's expose setUserInfo and update it locally if needed,
            // but correct way is to fetch fresh data.
            // Given MoneyLayout fetches on mount, we might consistently fetch.
            // But for immediate feedback, let's assume we can update store if we imported it.
            // Ideally MoneyWithdrawModal calls an API that updates server, then we re-fetch.
            window.location.reload(); // Simple refresh to sync data for now as MoneyLayout fetches on mount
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
              const signed = r.type === "income" ? r.amount : -r.amount;
              return (
                <div key={r.id} className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-gray-800">{r.title}</div>
                    <div className="mt-1 text-xs text-gray-400">{r.time}</div>
                  </div>

                  <div className="text-right">
                    <div
                      className={[
                        "text-sm font-semibold",
                        r.type === "income"
                          ? "text-primary-accent"
                          : "text-gray-800",
                      ].join(" ")}
                    >
                      {signed > 0 ? "+ " : "- "}
                      {formatKrw(Math.abs(signed))}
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
