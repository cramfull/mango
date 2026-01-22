import { useMemo, useState } from "react";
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

  onToggleLike?: (item: AuctionItem) => void;
  onSetAlarm?: (item: AuctionItem) => void;
  onJoin?: (item: AuctionItem) => void;

  openedCountdownText?: string;
  progressCountdownText?: string;
};

const formatKrw = (n: number) => `${n.toLocaleString()}원`;

function formatStartAt(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);

  const month = d.getMonth() + 1;
  const date = d.getDate();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");

  return `${month}/${date} ${hh}:${mm}`; // 예: 1/22 14:30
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

export default function AuctionItemCard({
  item,
  onClick,
  onToggleLike,
  onSetAlarm,
  onJoin,
  progressCountdownText,
}: Props) {
  const isReady = item.status === "READY";
  const isOpened = item.status === "OPENED";
  const isProgress = item.status === "PROGRESS";

  const [liked, setLiked] = useState(!!item.liked);
  const [alarmSet, setAlarmSet] = useState(false);

  const progressEndsIn = useMemo(() => {
    if (!isProgress) return "";
    if (progressCountdownText) return progressCountdownText;
    const c = calcCountdownHHMMSS(item.endAt);
    return c ? `종료까지 ${c}` : "";
  }, [isProgress, progressCountdownText, item.endAt]);

  const badge = useMemo(() => {
    if (isProgress)
      return { text: "경매중", cls: "bg-alert-success text-white" };
    if (isOpened)
      return { text: "경매 임박", cls: "bg-alert-warning text-black" };
    if (isReady)
      return { text: "경매 예정", cls: "bg-alert-notice text-white" };
    return null;
  }, [isProgress, isOpened, isReady]);

  return (
    <>
      {/* ======================= 모바일 레이아웃 ======================= */}
      <div
        className="md:hidden w-full flex gap-4 rounded-md border-b border-gray-200 bg-white p-3"
        onClick={() => onClick?.(item)}
        role="button"
      >
        {/* 왼쪽: 이미지 단독 */}
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md bg-grayscale-light/30">
          <img
            src={item.img}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* 오른쪽: 텍스트 + (우측 상단) 찜 */}
        <div className="min-w-0 flex-1 flex items-start justify-between gap-3">
          {/* 설명(좌측정렬) */}
          <div className="min-w-0 flex-1 text-left">
            <div className="text-sm font-semibold leading-snug">
              {/* line-clamp 안 쓰고 안전하게 */}
              <span className="block truncate">{item.title}</span>
            </div>

            <div className="mt-1 text-sm font-bold text-primary-accent">
              {formatKrw(
                isProgress
                  ? (item.currentPrice ?? item.startPrice)
                  : item.startPrice,
              )}
            </div>

            {/* READY 시작 시간 */}
            {isReady && item.startAt && (
              <div className="mt-2 text-xs text-grayscale-warm flex items-center gap-2">
                <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-gray-100">
                  ⏱
                </span>
                <span>{formatStartAt(item.startAt)}</span>
              </div>
            )}

            {/* PROGRESS 종료 카운트다운 */}
            {isProgress && progressEndsIn && (
              <div className="mt-2 text-xs text-grayscale-warm">
                {progressEndsIn}
              </div>
            )}

            {/* 액션 버튼 */}
            <div className="mt-2">
              {isReady && (
                <button
                  type="button"
                  className={[
                    "h-8 w-full rounded-md text-xs font-semibold transition",
                    alarmSet
                      ? "border border-yellow-300 bg-white text-yellow-400 hover:bg-yellow-50"
                      : "bg-yellow-300 text-white hover:bg-yellow-400",
                  ].join(" ")}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAlarmSet((p) => !p);
                    onSetAlarm?.(item);
                  }}
                >
                  {alarmSet ? "알람 설정됨" : "알람설정"}
                </button>
              )}

              {(isOpened || isProgress) && (
                <button
                  type="button"
                  className="h-8 w-full rounded-md bg-primary-accent/20 text-xs font-semibold text-primary-accent hover:bg-primary-accent/30"
                  onClick={(e) => {
                    e.stopPropagation();
                    onJoin?.(item);
                  }}
                >
                  입장하기
                </button>
              )}
            </div>
          </div>

          {/* 찜: 블록 우측(사진 밖), 상단 */}
          {isReady && (
            <div className="pt-0.5">
              <LikeButton
                active={liked}
                className="" // LikeButton 자체 크기대로
                onToggle={(next) => {
                  setLiked(next);
                  onToggleLike?.(item);
                }}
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
        {/* 이미지 */}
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
              onToggle={(next) => {
                setLiked(next);
                onToggleLike?.(item);
              }}
            />
          )}
        </div>

        <div className="p-3">
          <div className="text-sm font-semibold truncate">{item.title}</div>

          <div className="mt-2 text-xs text-grayscale-warm space-y-1">
            {isReady && item.startAt && (
              <div className="text-[11px] text-grayscale-warm">
                시작 {formatStartAt(item.startAt)}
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
              <button
                type="button"
                className={[
                  "h-8 w-full rounded-md text-xs font-semibold transition",
                  alarmSet
                    ? "border border-yellow-300 bg-white text-yellow-400 hover:bg-yellow-50"
                    : "bg-yellow-300 text-white hover:bg-yellow-400",
                ].join(" ")}
                onClick={(e) => {
                  e.stopPropagation();
                  setAlarmSet((p) => !p);
                  onSetAlarm?.(item);
                }}
              >
                {alarmSet ? "알람 설정됨" : "알람설정"}
              </button>
            )}

            {(isOpened || isProgress) && (
              <button
                type="button"
                className="h-8 w-full rounded-md bg-primary-accent/20 text-xs font-semibold text-primary-accent hover:bg-primary-accent/30"
                onClick={(e) => {
                  e.stopPropagation();
                  onJoin?.(item);
                }}
              >
                입장하기
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
