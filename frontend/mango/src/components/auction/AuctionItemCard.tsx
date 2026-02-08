import { useEffect, useMemo, useRef, useState } from "react";
import Button from "../../components/buttons/Button";
import LikeButton from "../../components/buttons/LikeButton";
import { useNavigate } from "react-router-dom";
import type { ContentType } from "../../type/auction/auctions/auctionListType";
import type { AuctionType } from "../../type/auction/auctions/auctionType";
import BellIcon from "../../assets/common/BellIcon";
import { normalizeUrl, handleImgError, emptyImagePng } from "../../utils/urlUtils";
import BuyIcon from "../../assets/buy.svg";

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

  /** 카드 클릭 시 기본 동작(상세이동) 대신 실행할 함수 */
  onClick?: (item: ContentType) => void;
};

const formatKrw = (n: number) => `${n.toLocaleString()}원`;

const formatOpenDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const h = date.getHours();
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${m}월 ${d}일 ${h}:${min}`;
};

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
      return "bg-[#EEC600] text-white";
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

export default function AuctionItemCard({
  item,
  onToggleLike,
  onSetAlarm,
  progressCountdownText,
  variant = "card",
  onClick,
}: Props) {
  const navigate = useNavigate();

  const isReady = item.auctionStatus === "READY";
  const isOpened = item.auctionStatus === "OPENED";
  const isProgress = item.auctionStatus === "PROGRESS";
  const isExpired = item.auctionStatus === "EXPIRED";
  const isSold = item.auctionStatus === "SOLD";

  // Use isOwner to control visibility
  const showLike = isReady || isProgress || isOpened || isExpired || isSold;
  const showAlarm = isReady;

  const [likedInner, setLikedInner] = useState(!!item.isLiked);
  const liked = item.isLiked ?? likedInner;

  const [alarmSet, setAlarmSet] = useState(!!item.isReminder);

  useEffect(() => {
    setAlarmSet(!!item.isReminder);
  }, [item.isReminder]);

  const isPending = !item.thumbnailUrl && (item.totalMediaCount ?? 0) > 0;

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

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    // 경매 중이면 종료시간(endAt)까지, 경매 임박이면 시작시간(startAt)까지 카운트다운
    if (!isProgress && !isOpened) return;

    const targetTime = isProgress ? item.endAt : item.startAt;
    if (!targetTime) return;

    const timer = setInterval(() => {
      const diff = new Date(targetTime).getTime() - Date.now();
      if (diff <= 0) {
        clearInterval(timer);
        setNow(new Date(targetTime).getTime());
      } else {
        setNow(Date.now());
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isProgress, isOpened, item.endAt, item.startAt]);

  const progressEndsIn = useMemo(() => {
    if (!isProgress) return "";
    if (progressCountdownText) return progressCountdownText;
    const diff = new Date(item.endAt).getTime() - now;
    if (diff <= 0) return "종료까지 00:00:00";

    const totalSec = Math.floor(diff / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");

    return `종료까지 ${h}:${m}:${s}`;
  }, [isProgress, progressCountdownText, item.endAt, now]);

  const openedStartsIn = useMemo(() => {
    if (!isOpened) return "";
    const diff = new Date(item.startAt).getTime() - now;
    if (diff <= 0) return "시작까지 00:00:00";

    const totalSec = Math.floor(diff / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");

    return `시작까지 ${h}:${m}:${s}`;
  }, [isOpened, item.startAt, now]);

  const callToggleLike = (next: boolean) => {
    setLikedInner(next);
    
    // Toast 메시지 표시
    if (next) {
      showToast("관심 경매에 추가되었습니다.");
    } else {
      showToast("관심 경매에서 제외되었습니다.");
    }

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
    e.preventDefault();
    if (item.isOwner) {
      showToast("내가 올린 경매는 알림 설정을 할 수 없어요");
      return;
    }
    
    // Toast 메시지 표시
    const nextAlarmState = !alarmSet;
    if (nextAlarmState) {
      showToast("알람 신청이 완료되었습니다.");
    } else {
      showToast("알람 신청이 취소되었습니다.");
    }
    
    setAlarmSet(nextAlarmState);
    onSetAlarm?.(item);
  };

  if (variant === "list") {
    return (
      <>
        <div
          className={`flex items-center gap-4 p-4 min-h-34 bg-white hover:bg-grayscale-light/5 transition-colors cursor-pointer group ${isExpired ? "opacity-60 grayscale" : ""
            }`}
          onClick={() =>
            onClick ? onClick(item) : navigate(`/auction/detail/${item.id}`)
          }
          role="button"
        >
          {/* 이미지 섹션 */}
          <div className="relative w-20 h-20 shrink-0 rounded-md overflow-hidden bg-grayscale-light/20">
            <img
              src={normalizeUrl(item.thumbnailUrl, isPending ? emptyImagePng : BuyIcon)}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => handleImgError(e, BuyIcon)}
            />
            {badge && (
              <div className="absolute top-1 left-1">
                <span
                  className={`inline-block px-2 py-1 text-xs font-bold text-white ${badge.cls} rounded-sm`}
                >
                  {badge.text}
                </span>
              </div>
            )}
          </div>

          {/* 정보 섹션 */}
          <div className="flex-1 text-sm min-w-0 flex flex-col justify-between self-stretch py-0.5">
            <div className="min-w-0 flex-1 overflow-hidden">
              {/* 카테고리 */}
              <div className="text-left text-[10px] text-grayscale-default/70 mb-0.5 truncate">
                {item.category?.name || "카테고리"}
              </div>

              {/* 제목 */}
              <h3 className="text-left font-semibold text-grayscale-dark leading-tight truncate text-base md:text-sm max-w-[280px] lg:max-w-none">
                {item.title}
              </h3>
            </div>
            {/* 가격 및 시간 정보 (카드 타입과 동기화) */}
            <div className="mt-1">
              {/* 3. 종료됨 (유찰/낙찰) */}
              {isExpired && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-grayscale-default">
                    판매 종료
                  </span>
                  <LikeButton
                    active={liked}
                    size={32}
                    onToggle={callToggleLike}
                  />
                </div>
              )}
              {isSold && (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-grayscale-default">
                    낙찰가 : {item.bid ? formatKrw(item.bid.price) : "-"}
                  </span>
                  <LikeButton
                    active={liked}
                    size={32}
                    onToggle={callToggleLike}
                  />
                </div>
              )}
            </div>

            {/* 하단 액션 영역 (정보와 버튼을 한 줄에) */}
            {!isExpired && (
              <div className="flex justify-between items-center mt-1">
                {/* 2. 진행중 (Progress) / 오픈됨 (Opened) / 준비중 (Ready) */}
                {(isProgress || isOpened || isReady) && (
                  <div>
                    <div className="flex flex-col text-left">
                      <p className="font-bold text-primary-accent text-sm">
                        <span className="text-[10px] font-medium mr-1 hidden md:inline">
                          시작가격
                        </span>
                        {formatKrw(item.startPrice)}
                      </p>
                      {isProgress && progressEndsIn && (
                        <span className="text-xs text-alert-success font-medium">
                          {progressEndsIn}
                        </span>
                      )}
                      {isOpened && openedStartsIn && (
                        <span className="text-xs text-alert-error font-medium">
                          {openedStartsIn}
                        </span>
                      )}
                      {isReady && item.openAt && (
                        <span className="text-xs text-alert-error font-medium">
                          {formatOpenDate(item.openAt)} 공개예정
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-1">
                  {showLike && !isSold && !isExpired && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0"
                    >
                      <LikeButton
                        active={liked}
                        size={32}
                        onToggle={callToggleLike}
                      />
                    </div>
                  )}
                  {isReady && showAlarm && (
                    <div className="flex flex-col items-end">
                      <span className="text-[10px] font-semibold text-secondary-accent mb-0.5">
                        {item.reminderCount || 0}명 신청 중
                      </span>
                      <Button
                        size="sm"
                        variant={alarmSet ? "default" : "primary"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSetAlarm(e);
                        }}
                        disabled={item.isOwner}
                        className={`h-7 px-3 flex items-center justify-center rounded-lg border transition-colors text-[10px] font-bold ${item.isOwner ? "" : "border-primary-accent/30"}`}
                      >
                        <BellIcon color={alarmSet ? "primary" : "white"} />
                      </Button>
                    </div>
                  )}

                  {(isOpened || isProgress) && (
                    <Button
                      size="sm"
                      variant="default"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/auction/detail/${item.id}`);
                      }}
                      className="w-auto! px-3 h-7! whitespace-nowrap text-xs"
                    >
                      참여
                    </Button>
                  )}
                </div>
              </div>
            )}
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
        </div >
      </>
    );
  }

  return (
    <>
      {/* Container */}
      <div
        className={`w-full flex flex-col text-left shrink-0 bg-white overflow-hidden cursor-pointer group ${isExpired ? "opacity-60 grayscale" : ""
          }`}
        onClick={() =>
          onClick ? onClick(item) : navigate(`/auction/detail/${item.id}`)
        }
      >
        {/* 이미지 영역 */}
        <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-grayscale-light/20 mb-3">
          <img
            src={normalizeUrl(item.thumbnailUrl, isPending ? emptyImagePng : BuyIcon)}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => handleImgError(e, BuyIcon)}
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
            <div className="absolute top-2 right-2 bg-white/50 backdrop-blur-sm rounded-full p-1">
              <LikeButton active={liked} onToggle={callToggleLike} />
            </div>
          )}
        </div>

        {/* 텍스트 내용 */}
        <div className="flex flex-col p-1">
          {/* 카테고리 */}
          <div className="text-xs text-grayscale-default">
            {`${item.category?.name}` || "카테고리"}
          </div>

          {/* 제목 */}
          <h3 className="text-lg font-default text-grayscale-dark line-clamp-1 leading-snug break-all">
            {item.title}
          </h3>

          <div>

            {/* 2. 진행중 (Progress) / 오픈됨 (Opened) / 준비중 (Ready) */}
            {(isProgress || isOpened || isReady) && (
              <div className="flex flex-col text-left">
                <p className="text-lg font-bold">
                  <span className="text-sm">시작가</span>
                  {` ${formatKrw(item.startPrice)}`}
                </p>
                {/* 필요시 남은 시간 표시 */}
                {isProgress && progressEndsIn && (
                  <span className="text-xs text-alert-success font-medium">
                    {progressEndsIn}
                  </span>
                )}
                {isOpened && openedStartsIn && (
                  <span className="text-xs text-alert-error font-medium">
                    {openedStartsIn}
                  </span>
                )}
                {isReady && item.openAt && (
                  <span className="text-xs text-alert-error font-medium">
                    {formatOpenDate(item.openAt)} 공개예정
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
            {isSold && (
              <span className="text-sm font-bold text-grayscale-default">
                낙찰가 : {item.bid ? formatKrw(item.bid.price) : "-"}
              </span>
            )}
          </div>

          {/* 하단 액션 버튼 (카드형은 꽉 차게) */}
          <div className="mt-6">
            {isReady && showAlarm && (
              <div className="flex flex-col items-start">
                <span className="text-xs font-semibold text-alert-error mb-1">
                  {item.reminderCount || 0}명 신청 중
                </span>
                <Button
                  size="sm"
                  variant={alarmSet ? "default" : "primary"}
                  onClick={handleSetAlarm}
                  disabled={item.isOwner}
                  className="w-full h-8"
                >
                  <div className="flex font-bold items-center justify-center gap-1">
                    <BellIcon color={alarmSet ? "primary" : "white"} />
                    <span>{alarmSet ? "알림신청 완료" : "알림신청"}</span>
                  </div>
                </Button>
              </div>
            )}

            {(isOpened || isProgress) && (
              <Button
                size="sm"
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/auction/detail/${item.id}`);
                }}
                className="w-full h-8 font-bold"
              >
                입장하기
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
