import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useIsApp from "./UserPageApp";
import DefaultProfileIcon from "/icons/user/defaultProfile.svg";
import CameraIcon from "/icons/user/camera.svg";
import Button from "../../components/buttons/Button";

// 임시 로그인 유저 (나중에 auth로 교체)
const LOGIN_USER_ID = 1;

// mock 닉네임 DB (나중에 API로 교체)
const TAKEN_NICKNAMES = ["김싸피", "박싸피", "SSAFY", "admin", "테스트"];

type NickCheckStatus = "idle" | "valid" | "invalid";

type SavedProfile = {
  nickname: string;
  imageDataUrl: string | null;
};

const STORAGE_KEY = "buybye_profile";

const UserEditPage: React.FC = () => {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const { userId } = useParams();

  const profileUserId = Number(userId);
  const isMyPage = profileUserId === LOGIN_USER_ID; // 나중에 auth 연결 시 교체

  const initialProfile: SavedProfile = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { nickname: "김싸피", imageDataUrl: null };
      const parsed = JSON.parse(raw) as SavedProfile;
      return {
        nickname: parsed.nickname ?? "김싸피",
        imageDataUrl: parsed.imageDataUrl ?? null,
      };
    } catch {
      return { nickname: "김싸피", imageDataUrl: null };
    }
  }, []);

  // 내 페이지가 아니면(타인이 edit 접근) 일단 뒤로 보내기 (지금 단계에서 최소 안전장치)
  useEffect(() => {
    if (!isMyPage) navigate(`/user/${profileUserId}`, { replace: true });
  }, [isMyPage, navigate, profileUserId]);

  const [nickname, setNickname] = useState(initialProfile.nickname);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(
    initialProfile.imageDataUrl,
  );

  // 닉네임 중복확인 상태
  const [checkStatus, setCheckStatus] = useState<NickCheckStatus>("idle");
  const [checkMessage, setCheckMessage] = useState<string>("");

  // “현재와 다를 때만” 중복확인 활성화
  const isNicknameChanged = nickname.trim() !== initialProfile.nickname.trim();
  const canCheck =
    isNicknameChanged &&
    nickname.trim().length >= 2 &&
    nickname.trim().length <= 10;

  // 파일 선택
  const fileRef = useRef<HTMLInputElement | null>(null);

  const openPicker = () => fileRef.current?.click();

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = async (
    e,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 이미지 미리보기: DataURL로 저장 (API 없으니 가장 간단)
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(String(reader.result));
    };
    reader.readAsDataURL(file);

    // 같은 파일 다시 선택 가능하도록 reset
    e.target.value = "";
  };

  // 닉네임 바뀌면 중복확인 결과 리셋
  useEffect(() => {
    setCheckStatus("idle");
    setCheckMessage("");
  }, [nickname]);

  const handleCheckNickname = async () => {
    if (!canCheck) return;

    const value = nickname.trim();

    // mock 비동기(나중에 API로 교체)
    await new Promise((r) => setTimeout(r, 250));

    const taken =
      TAKEN_NICKNAMES.map((v) => v.toLowerCase()).includes(
        value.toLowerCase(),
      ) && value.toLowerCase() !== initialProfile.nickname.trim().toLowerCase();

    if (taken) {
      setCheckStatus("invalid");
      setCheckMessage("이미 사용중인 닉네임입니다.");
    } else {
      setCheckStatus("valid");
      setCheckMessage("사용 가능한 닉네임입니다.");
    }
  };

  // 저장
  const handleDone = () => {
    // 저장 조건: 닉네임이 변경됐다면 “중복확인 valid”일 때만 저장
    if (isNicknameChanged && checkStatus !== "valid") {
      setCheckStatus("invalid");
      setCheckMessage("닉네임 중복확인을 완료해주세요.");
      return;
    }

    const payload: SavedProfile = {
      nickname: nickname.trim(),
      imageDataUrl,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));

    // 저장 후 뒤로 (프로필로)
    navigate(`/user/${profileUserId}`);
  };

  // UI용: 메시지 색상
  const msgClass =
    checkStatus === "valid"
      ? "text-green-600"
      : checkStatus === "invalid"
        ? "text-red-600"
        : "text-black/50";

  // ====== UI ======
  return (
    <div className={isApp ? "min-h-screen bg-[#f7f4ee]" : ""}>
      {/* APP 상단바 (X / 완료) */}
      {isApp && (
        <div className="flex items-center justify-between px-4 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-2xl font-normal text-black/70"
            aria-label="닫기"
          >
            ×
          </button>
          <button
            type="button"
            onClick={handleDone}
            className="text-sm font-extrabold text-black/80"
          >
            저장
          </button>
        </div>
      )}

      {/* WEB */}
      {!isApp && (
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          내 정보
        </h1>
      )}

      {/* 카드 */}
      <div className={isApp ? "px-4 py-4" : ""}>
        <div
          className={`
            w-full bg-white rounded-xl border border-grayscale-light
            ${isApp ? "p-5 pb-3" : "p-15"}
        `}
        >
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* 프로필 이미지 */}
            <div className="relative">
              <button
                type="button"
                onClick={openPicker}
                className="w-26 h-26 rounded-full border border-grayscale-warm/60 overflow-hidden flex items-center justify-center"
                aria-label="프로필 이미지 선택"
              >
                {imageDataUrl ? (
                  <img
                    src={imageDataUrl}
                    alt="프로필"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  // 기본 아이콘(이미지 없을 때)
                  <img
                    src={imageDataUrl ?? DefaultProfileIcon}
                    alt="프로필"
                    className="w-full h-full object-cover"
                  />
                )}
              </button>

              {/* 카메라 버튼 */}
              <button
                type="button"
                onClick={openPicker}
                className="
                    absolute -right-1 -bottom-1
                    w-9 h-9 rounded-full
                    flex items-center justify-center
                "
              >
                <img src={CameraIcon} alt="사진 선택" className="w-8 h-8" />
              </button>

              {/* 숨겨진 input */}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileChange}
              />
            </div>

            {/* 닉네임 */}
            <div className="flex-1 w-full">
              <label className="block text-sm font-normal text-black/60 mb-2 text-left">
                닉네임
              </label>

              <div className={isApp ? "w-full" : "w-120"}>
                <div className="relative w-full">
                  <input
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="닉네임을 입력해주세요."
                    className="
                    w-full h-12 px-4 pr-27
                    rounded-xl border border-grayscale-light
                    focus:outline-none focus:ring-1 focus:ring-grayscale-warm/60
                    text-black font-bold
                    placeholder:text-grayscale-warm/80 placeholder:font-medium
                    box-border
                    "
                  />

                  <div className="absolute right-2 top-1/2 -translate-y-1/2 w-23">
                    <Button
                      variant="default"
                      size="sm"
                      disabled={!canCheck}
                      onClick={handleCheckNickname}
                      className="h-9"
                    >
                      중복확인
                    </Button>
                  </div>
                </div>
              </div>

              {/* 메시지 */}
              <p
                className={`mt-2 mr-28 text-[10px] text-right font-normal ${msgClass}`}
              >
                {checkMessage ||
                  (isNicknameChanged
                    ? "닉네임 변경 시 중복확인이 필요합니다."
                    : "")}
              </p>

              {!isApp && (
                <div className="mt-6 flex justify-end">
                  <div className="w-20 flex">
                    <Button variant="primary" size="sm" onClick={handleDone}>
                      저장
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {isApp && <div className="h-10" />}
    </div>
  );
};

export default UserEditPage;
