import { useEffect, useMemo, useRef, useState } from "react";
import Button from "../../components/buttons/Button";
import LikeButton from "../../components/buttons/LikeButton";
import { useNavigate } from "react-router-dom";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import type { AuctionType } from "../../type/auction/auctions/auctionType";

export type AuctionStatus = AuctionType;

type Props = {
  item: ContentType;

  onToggleLike?:
    | ((next: boolean, item: ContentType) => void)
    | ((item: ContentType) => void);

  onSetAlarm?: (item: ContentType) => void;
  onJoin?: (item: ContentType) => void;

  openedCountdownText?: string;
  progressCountdownText?: string;

  variant?: "card" | "list";
  hideStatus?: boolean;
  hideLike?: boolean;
};

const formatKrw = (n: number) => `${n.toLocaleString()}원`;

function formatSchedule(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const DD = String(d.getDate()).padStart(2, "0");
  const HH = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${MM}/${DD} ${HH}:${mm}`;
}

function calcCountdownHHMMSS(targetIso?: string) {
  if (!targetIso) return "";
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return "00:00:00";
  const totalSec = Math.floor(diff / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// function statusLabel(status: AuctionStatus) {
function statusLabel(status: string) {
  switch (status?.toUpperCase()) {
    case "READY":
      return "경매 예정";
    case "OPENED":
      return "경매 임박";
    case "PROGRESS":
      return "경매중";
    case "SOLD":
      return "낙찰완료";
    case "EXPIRED":
      return "유찰";
    case "CANCELED":
      return "취소";
    default:
      return status;
  }
}

// function statusBadgeCls(status: AuctionStatus) {
function statusBadgeCls(status: string) {
  switch (status?.toUpperCase()) {
    case "PROGRESS":
      return "bg-alert-success text-white";
    case "OPENED":
      return "bg-alert-error text-white";
    case "READY":
      return "bg-primary-accent text-white";
    case "SOLD":
      return "bg-gray-700 text-white";
    case "EXPIRED":
      return "bg-gray-400 text-white";
    case "CANCELED":
      return "bg-gray-200 text-gray-700";
    default:
      return "bg-gray-200 text-gray-700";
  }
}

const BellIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="mr-1"
  >
    <path
      d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6981 21.5547 10.4458 21.3031 10.27 21"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function AuctionItemCard({
  item,
  onToggleLike,
  onSetAlarm,
  onJoin,
  progressCountdownText,
  variant = "card",
}: Props) {
  const navigate = useNavigate();

  const isReady = item.auctionStatus === "READY";
  const isOpened = item.auctionStatus === "OPENED";
  const isProgress = item.auctionStatus === "PROGRESS";
  const isExpired = item.auctionStatus === "EXPIRED";

  // Use isOwner to control visibility -> Now clickable but restricted action
  const showLike = isReady || isProgress || isOpened;
  const showAlarm = isReady;

  const [likedInner, setLikedInner] = useState(!!item.isLiked);
  const liked = item.isLiked ?? likedInner;

  const [alarmSet, setAlarmSet] = useState(!!item.isReminder);

  useEffect(() => {
    setAlarmSet(!!item.isReminder);
  }, [item.isReminder]);

  // Toast State
  const [toast, setToast] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const showToast = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(msg);
    setToastVisible(true);
    toastTimer.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimer.current = window.setTimeout(() => {
        setToast(null);
      }, 300);
    }, 1500);
  };

  const badge = useMemo(() => {
    return {
      text: statusLabel(item.auctionStatus),
      cls: statusBadgeCls(item.auctionStatus),
    };
  }, [item.auctionStatus]);

  const progressEndsIn = useMemo(() => {
    if (!isProgress) return "";
    if (progressCountdownText) return progressCountdownText;
    const c = calcCountdownHHMMSS(item.endAt);
    return c ? `종료까지 ${c}` : "";
  }, [isProgress, progressCountdownText, item.endAt]);

  const callToggleLike = (next: boolean) => {
    if (item.isOwner) {
      showToast("내가 올린 경매는 찜할 수 없어요");
      return;
    }

    setLikedInner(next);

    if (!onToggleLike) return;

    // (next, item) 방식이면 next 전달
    if (onToggleLike.length >= 2) {
      (onToggleLike as (next: boolean, item: ContentType) => void)(next, item);
      return;
    }
    // 기존 (item) 방식이면 item만
    (onToggleLike as (item: ContentType) => void)(item);
  };

  const handleSetAlarm = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.isOwner) {
      showToast("내가 올린 경매는 알림 설정을 할 수 없어요");
      return;
    }
    setAlarmSet((p) => !p);
    onSetAlarm?.(item);
  };

  if (variant === "list") {
    return (
      <div
        className={`w-full flex items-start gap-4 p-4 bg-white border-b border-grayscale-light hover:bg-grayscale-light/5 transition-colors cursor-pointer ${
          isExpired ? "opacity-60 grayscale" : ""
        }`}
        onClick={() => navigate(`/auction/detail/${item.id}`)}
        role="button"
      >
        {/* 이미지 섹션 */}
        <div className="relative w-28 h-28 shrink-0 rounded-lg overflow-hidden bg-grayscale-light/20">
          <img
            src={`https://${item.thumbnailUrl}`}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          {badge && (
            <div className="absolute top-0 left-0">
              <span
                className={`inline-block px-2 py-1 text-[10px] font-bold text-white ${badge.cls}`}
              >
                {badge.text}
              </span>
            </div>
          )}
        </div>

        {/* 정보 섹션 */}
        <div className="flex-1 shrink-0 flex flex-col justify-between self-stretch">
          <div>
            {/* 카테고리 */}
            <div className="text-xs text-grayscale-default mb-1">
              {item.category?.name || "카테고리"}
            </div>

            {/* 제목 */}
            <h3 className="text-base font-bold text-grayscale-dark line-clamp-2 leading-tight mb-1">
              {item.title}
            </h3>

            {/* 가격 및 시간 정보 */}
            <div className="text-sm font-bold text-primary-accent mt-2">
              {isReady ? (
                <span className="text-grayscale-warm font-medium">
                  {formatSchedule(item.openAt)} 오픈 예정
                </span>
              ) : (
                <span>{formatKrw(item.startPrice)}</span>
              )}
            </div>
          </div>

          {/* 액션 버튼 (리스트에서는 작게 혹은 아이콘으로) */}
          <div className="flex justify-between items-end mt-2">
            <div className="text-xs text-primary-accent font-medium">
              {isReady ? `${item.viewCount || 0}명 대기 중` : ""}
            </div>

            <div className="flex items-center gap-2">
              {showLike && (
                <div onClick={(e) => e.stopPropagation()}>
                  <LikeButton active={liked} onToggle={callToggleLike} />
                </div>
              )}

              {isReady && showAlarm && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSetAlarm(e);
                  }}
                  className={`h-9 px-3 flex items-center justify-center rounded-lg border transition-colors text-xs font-bold ${
                    alarmSet
                      ? "bg-primary-accent border-primary-accent text-white"
                      : "bg-white border-grayscale-border text-grayscale-default hover:bg-grayscale-light/10"
                  }`}
                >
                  {alarmSet ? "알림 신청 완료" : "알림신청"}
                </Button>
              )}

              {(isOpened || isProgress) && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJoin?.(item);
                  }}
                  className="w-auto! px-4 h-9!"
                >
                  참여하기
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Container */}
      <div
        className={`w-full flex flex-col text-left shrink-0 bg-white overflow-hidden cursor-pointer group ${
          isExpired ? "opacity-60 grayscale" : ""
        }`}
        onClick={() => navigate(`/auction/detail/${item.id}`)}
      >
        {/* 이미지 영역 */}
        <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-grayscale-light/20 mb-3">
          <img
            src={`https://${item.thumbnailUrl}`}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* 뱃지 */}
          {badge && (
            <div className="absolute top-3 left-3">
              <span
                className={`inline-block px-2 py-1 rounded-md text-xs font-bold text-white shadow-sm ${badge.cls}`}
              >
                {badge.text}
              </span>
            </div>
          )}

          {/* 찜하기 버튼 (카드형 우상단) */}
          {showLike && (
            <div className="absolute top-2 right-2">
              <LikeButton active={liked} onToggle={callToggleLike} />
            </div>
          )}
        </div>

        {/* 텍스트 내용 */}
        <div className="flex flex-col gap-1 p-1">
          {/* 카테고리 */}
          <div className="text-xs text-grayscale-default">
            {`${item.category?.name}` || "카테고리"}
          </div>

          {/* 제목 */}
          <h3 className="text-lg font-bold text-grayscale-dark line-clamp-2 leading-snug">
            {item.title}
          </h3>

          {/* 가격 / 시간 / 상태 텍스트 */}
          <div className="mt-1">
            {/* 1. 준비중 (Ready) */}
            {isReady && (
              <div className="flex flex-col gap-1">
                <span className="text-base font-bold text-primary-accent">
                  {formatSchedule(item.openAt)} 공개예정
                </span>
                <span className="text-xs text-primary-accent font-medium">
                  {item.viewCount || 0}명 알림신청 중
                </span>
              </div>
            )}

            {/* 2. 진행중 (Progress) / 오픈됨 (Opened) */}
            {(isProgress || isOpened) && (
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary-accent">
                  {formatKrw(item.startPrice)}
                </span>
                {/* 필요시 남은 시간 표시 */}
                {isProgress && progressEndsIn && (
                  <span className="text-xs text-alert-success font-medium">
                    {progressEndsIn}
                  </span>
                )}
              </div>
            )}

            {/* 3. 종료됨 */}
            {isExpired && (
              <span className="text-sm font-bold text-grayscale-default">
                판매 종료
              </span>
            )}
          </div>

          {/* 하단 액션 버튼 (카드형은 꽉 차게) */}
          <div className="mt-3">
            {isReady && showAlarm && (
              <Button
                variant={alarmSet ? "primary" : "default"}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSetAlarm(e);
                }}
                className="w-full h-8 border-primary-accent/30"
              >
                {alarmSet ? (
                  <div className="flex items-center justify-center gap-1">
                    <BellIcon />
                    <span>알림신청 완료</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    <BellIcon />
                    <span>알림신청</span>
                  </div>
                )}
              </Button>
            )}

            {(isOpened || isProgress) && (
              <Button
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onJoin?.(item);
                }}
                className="w-full h-8"
              >
                입찰하기
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={[
            "fixed left-1/2 bottom-16 z-10 -translate-x-1/2",
            "rounded-full bg-black/80 px-4 py-2 text-sm text-white",
            "transition-opacity duration-300",
            toastVisible ? "opacity-100" : "opacity-0",
          ].join(" ")}
          onClick={(e) => e.stopPropagation()}
        >
          {toast}
        </div>
      )}
    </>
  );
}
