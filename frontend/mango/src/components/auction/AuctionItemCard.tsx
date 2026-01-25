import { useMemo, useState } from "react";
import Button from "../../components/buttons/Button";
import LikeButton from "../../components/buttons/LikeButton";

export type AuctionStatus =
  | "READY"
  | "OPENED"
  | "PROGRESS"
  | "SOLD"
  | "EXPIRED"
  | "CANCELED";

export type AuctionItem = {
  id: string;
  title: string;
  img: string;

  startPrice: number;
  currentPrice?: number;

  startAt?: string;
  endAt?: string;

  status: AuctionStatus;
  liked?: boolean;
};

type Props = {
  item: AuctionItem;
  onClick?: (item: AuctionItem) => void;

  onToggleLike?:
    | ((next: boolean, item: AuctionItem) => void)
    | ((item: AuctionItem) => void);

  onSetAlarm?: (item: AuctionItem) => void;
  onJoin?: (item: AuctionItem) => void;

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

function statusLabel(status: AuctionStatus) {
  switch (status) {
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

function statusBadgeCls(status: AuctionStatus) {
  switch (status) {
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
    case "CANCELED": // 혹시몰라서 넣어둠
      return "bg-gray-200 text-gray-700";
    default:
      return "bg-gray-200 text-gray-700";
  }
}

export default function AuctionItemCard({
  item,
  onClick,
  onToggleLike,
  onSetAlarm,
  onJoin,
  progressCountdownText,
  variant = "card",
  hideStatus = false,
  hideLike = false,
}: Props) {
  const isReady = item.status === "READY";
  const isOpened = item.status === "OPENED";
  const isProgress = item.status === "PROGRESS";

  const [likedInner, setLikedInner] = useState(!!item.liked);
  const liked = item.liked ?? likedInner;

  const [alarmSet, setAlarmSet] = useState(false);

  const progressEndsIn = useMemo(() => {
    if (!isProgress) return "";
    if (progressCountdownText) return progressCountdownText;
    const c = calcCountdownHHMMSS(item.endAt);
    return c ? `종료까지 ${c}` : "";
  }, [isProgress, progressCountdownText, item.endAt]);

  const scheduleIso =
    item.status === "SOLD" ||
    item.status === "EXPIRED" ||
    item.status === "CANCELED"
      ? (item.endAt ?? item.startAt)
      : item.startAt;

  const scheduleText = formatSchedule(scheduleIso);

  const callToggleLike = (next: boolean) => {
    setLikedInner(next);

    if (!onToggleLike) return;

    // (next, item) 방식이면 next 전달
    if (onToggleLike.length >= 2) {
      (onToggleLike as (next: boolean, item: AuctionItem) => void)(next, item);
      return;
    }
    // 기존 (item) 방식이면 item만
    (onToggleLike as (item: AuctionItem) => void)(item);
  };

  // ======================= LIST VARIANT (웹/앱 공통 리스트) =======================
  if (variant === "list") {
    return (
      <div
        className={[
          "w-full flex items-center",
          "bg-white rounded-md",
          "p-6 gap-5",
          "md:p-8 md:gap-8",
        ].join(" ")}
        onClick={() => onClick?.(item)}
        role="button"
      >
        {/* 이미지 */}
        <div className="relative h-20 w-20 md:h-30 md:w-30 shrink-0 overflow-hidden rounded-md bg-grayscale-light/30">
          {!hideStatus && (
            <span
              className={[
                "absolute left-1 top-1",
                "rounded-full px-2 py-0.5 text-[6px] font-semibold",
                "md:hidden",
                statusBadgeCls(item.status),
              ].join(" ")}
            >
              {statusLabel(item.status)}
            </span>
          )}

          <img
            src={item.img}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* 본문 */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {!hideStatus && (
              <span
                className={[
                  "absolute left-1 top-1",
                  "rounded-full px-2 py-0.5 text-[6px] font-semibold",
                  "md:hidden",
                  statusBadgeCls(item.status),
                ].join(" ")}
              >
                {statusLabel(item.status)}
              </span>
            )}

            <span className="min-w-0 truncate text-base md:text-sm font-semibold leading-snug">
              {item.title}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm md:text-xs text-grayscale-warm">
            <span>
              시작가{" "}
              <span className="font-semibold text-primary-accent">
                {formatKrw(item.startPrice)}
              </span>
            </span>
            <span className="text-gray-300">|</span>
            <span>{scheduleText}</span>
          </div>
        </div>

        {/* 찜 */}
        {!hideLike && (
          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            <LikeButton active={liked} onToggle={callToggleLike} />
          </div>
        )}
      </div>
    );
  }

  // ======================= 기존 CARD UI(그대로) =======================

  const badge = useMemo(() => {
    return { text: statusLabel(item.status), cls: statusBadgeCls(item.status) };
  }, [item.status]);

  return (
    <>
      {/* ======================= 모바일 레이아웃(기존) ======================= */}
      <div
        className="md:hidden w-full flex gap-4 rounded-md border-b border-gray-200 bg-white p-3"
        onClick={() => onClick?.(item)}
        role="button"
      >
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md bg-grayscale-light/30">
          <img
            src={item.img}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 text-left">
            <div className="text-sm font-semibold leading-snug">
              <span className="block truncate">{item.title}</span>
            </div>

            <div className="mt-1 text-sm font-bold text-primary-accent">
              {formatKrw(
                isProgress
                  ? (item.currentPrice ?? item.startPrice)
                  : item.startPrice,
              )}
            </div>

            {isReady && item.startAt && (
              <div className="mt-2 text-xs text-grayscale-warm flex items-center gap-2">
                <span>{formatSchedule(item.startAt)}</span>
              </div>
            )}

            {isProgress && progressEndsIn && (
              <div className="mt-2 text-xs text-grayscale-warm">
                {progressEndsIn}
              </div>
            )}

            <div className="mt-2">
              {isReady && (
                <Button
                  size="sm"
                  variant={alarmSet ? "default" : "primary"}
                  onClick={() => {
                    setAlarmSet((p) => !p);
                    onSetAlarm?.(item);
                  }}
                >
                  {alarmSet ? "알람 설정됨" : "알람설정"}
                </Button>
              )}

              {(isOpened || isProgress) && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => {
                    onJoin?.(item);
                  }}
                >
                  입장하기
                </Button>
              )}
            </div>
          </div>

          {isReady && (
            <div className="pt-0.5">
              <LikeButton
                active={liked}
                className=""
                onToggle={callToggleLike}
              />
            </div>
          )}
        </div>
      </div>

      {/* ======================= 데스크탑 레이아웃(기존 카드) ======================= */}
      <div
        className="hidden md:block overflow-hidden rounded-md border border-grayscale-light bg-white cursor-pointer hover:shadow-sm transition"
        onClick={() => onClick?.(item)}
      >
        <div className="relative aspect-square w-full bg-grayscale-light/30">
          <img
            src={item.img}
            alt={item.title}
            className="h-full w-full object-cover"
          />

          {badge && (
            <span
              className={`absolute left-2 top-2 rounded-full px-2 py-1 text-[11px] font-semibold ${badge.cls}`}
            >
              {badge.text}
            </span>
          )}

          {isReady && (
            <LikeButton
              active={liked}
              className="absolute right-2 top-2"
              onToggle={callToggleLike}
            />
          )}
        </div>

        <div className="p-3">
          <div className="text-sm font-semibold truncate">{item.title}</div>

          <div className="mt-2 text-xs text-grayscale-warm space-y-1">
            {isReady && item.startAt && (
              <div className="text-[11px] text-grayscale-warm">
                시작 {formatSchedule(item.startAt)}
              </div>
            )}

            {isProgress ? (
              <>
                <div>
                  현재가{" "}
                  <span className="text-primary-accent font-bold">
                    {formatKrw(item.currentPrice ?? item.startPrice)}
                  </span>
                </div>
                <div className="text-[11px]">
                  시작가 {formatKrw(item.startPrice)}
                </div>
              </>
            ) : (
              <div>
                시작가{" "}
                <span className="text-primary-accent font-bold">
                  {formatKrw(item.startPrice)}
                </span>
              </div>
            )}

            {isProgress && progressEndsIn && (
              <div className="text-[11px] text-grayscale-warm">
                {progressEndsIn}
              </div>
            )}
          </div>

          <div className="mt-3">
            {isReady && (
              <Button
                size="sm"
                variant={alarmSet ? "default" : "primary"}
                onClick={() => {
                  setAlarmSet((p) => !p);
                  onSetAlarm?.(item);
                }}
              >
                {alarmSet ? "알람 설정됨" : "알람설정"}
              </Button>
            )}

            {(isOpened || isProgress) && (
              <Button
                size="sm"
                variant="default"
                onClick={() => {
                  onJoin?.(item);
                }}
              >
                입장하기
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
