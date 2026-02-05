
import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useIsApp from "./UserPageApp";
import DefaultProfileIcon from "/icons/user/defaultProfile.svg";
import CameraIcon from "/icons/user/camera.svg";
import Button from "../../components/buttons/Button";
import { getUsers, patchUser } from "../../service/core/users/fetchUsers";
import { checkNickname } from "../../service/core/users/fetchNickname";
import { postMedia } from "../../service/media/fetchMedia";
import useAuthStore from "../../store/auth/useAuthStore";
import { jwtDecode } from "jwt-decode";

const UserEditPage: React.FC = () => {
  const isApp = useIsApp(768);
  const navigate = useNavigate();
  const { userId } = useParams();
  const { accessToken } = useAuthStore();

  const myId = useMemo<number | null>(() => {
    if (!accessToken) return null;
    try {
      return jwtDecode<{ userId: number }>(accessToken).userId;
    } catch {
      return null;
    }
  }, [accessToken]);

  const profileUserId = Number(userId);
  const isMyPage = profileUserId === myId;

  const [isLoading, setIsLoading] = useState(true);
  const [initialNickname, setInitialNickname] = useState("");
  const [nickname, setNickname] = useState("");
  const [description, setDescription] = useState("");
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Image Upload State
  const [uploadedMediaId, setUploadedMediaId] = useState<number | undefined>(undefined);
  const [isImageUploading, setIsImageUploading] = useState(false);

  // Validation States
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [nicknameMessage, setNicknameMessage] = useState("");
  const [isNicknameFormatValid, setIsNicknameFormatValid] = useState(true);

  // Redirect if not my page
  useEffect(() => {
    if (myId && !isMyPage) {
      alert("접근 권한이 없습니다.");
      navigate(`/user/${profileUserId}`, { replace: true });
    }
  }, [isMyPage, myId, navigate, profileUserId]);

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      if (!profileUserId) return;
      try {
        const data = await getUsers(String(profileUserId), true);
        if (data) {
          setInitialNickname(data.nickname);
          setNickname(data.nickname);
          setDescription(data.description || "");
          setPreviewImage(data.profileImage || null);
          // If there's an existing profile image, we should consider it "uploaded"
          // This assumes the backend returns the mediaId or we can derive it.
          // For now, we'll just set the preview. The new logic will handle new uploads.
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [profileUserId]);

  // Nickname Validation Logic
  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, 20);
    setNickname(value);
    setIsAvailable(null); // Reset availability status on change

    if (value.length === 0) {
      setNicknameMessage("");
      setIsNicknameFormatValid(false);
      return;
    }

    const regex = /^[a-zA-Z0-9가-힣 ]+$/;
    if (!regex.test(value)) {
      setNicknameMessage("사용할 수 없는 닉네임입니다.");
      setIsNicknameFormatValid(false);
    } else {
      setNicknameMessage("");
      setIsNicknameFormatValid(true);
    }
  };

  const handleCheckNickname = async () => {
    if (!isNicknameFormatValid || !nickname || nickname === initialNickname) return;

    try {
      const response = await checkNickname(nickname);
      setIsAvailable(response.available);
      if (response.available) {
        setNicknameMessage("사용 가능한 닉네임입니다.");
      } else {
        setNicknameMessage("이미 사용 중인 닉네임입니다.");
      }
    } catch (err) {
      console.error(err);
      alert("중복 확인 중 오류가 발생했습니다.");
    }
  };

  // File Input & Validation
  const fileRef = useRef<HTMLInputElement | null>(null);
  const openPicker = () => fileRef.current?.click();

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Extension Check
    const validTypes = ["image/jpeg", "image/png", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      alert("이미지 파일(JPG, PNG)만 업로드 가능합니다.");
      e.target.value = "";
      return;
    }

    // 2. Magic Number Check (Real content validation)
    const isValidSignature = await new Promise<boolean>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = (evt) => {
        if (!evt.target?.result) return resolve(false);
        const arr = new Uint8Array(evt.target.result as ArrayBuffer).subarray(0, 4);
        const header = Array.from(arr).map(byte => byte.toString(16).padStart(2, "0")).join("");

        // FF D8 FF (JPEG), 89 50 4E 47 (PNG)
        if (header.startsWith("ffd8") || header === "89504e47") {
          resolve(true);
        } else {
          resolve(false);
        }
      };
      reader.onerror = () => resolve(false);
      reader.readAsArrayBuffer(file.slice(0, 4));
    });

    if (!isValidSignature) {
      alert("올바르지 않은 이미지 파일입니다.");
      e.target.value = "";
      return;
    }

    // Preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewImage(String(reader.result));
    };
    reader.readAsDataURL(file);

    // Immediate Upload
    try {
      setIsImageUploading(true);
      const uploadedIds = await postMedia([file]);
      if (uploadedIds && uploadedIds.length > 0) {
        setUploadedMediaId(uploadedIds[0]);
      }
    } catch (err) {
      console.error("Image upload failed", err);
      alert("이미지 업로드에 실패했습니다.");
      setPreviewImage(null); // Revert preview on failure
      setUploadedMediaId(undefined); // Clear uploaded ID
    } finally {
      setIsImageUploading(false);
      e.target.value = ""; // Reset input
    }
  };

  // Save Logic
  const isNicknameChanged = nickname !== initialNickname;
  // If changed, must be format valid AND (available checked TRUE). If not changed, just valid format is enough.
  const canSave =
    !isImageUploading &&
    isNicknameFormatValid &&
    (!isNicknameChanged || (isNicknameChanged && isAvailable === true));

  const handleDone = async () => {
    if (!canSave) {
      if (isImageUploading) {
        alert("이미지 업로드 중입니다. 잠시만 기다려주세요.");
        return;
      }
      if (isNicknameChanged && isAvailable !== true) {
        alert("닉네임 중복 확인을 진행해주세요.");
        return;
      }
      alert("입력 정보를 확인해주세요.");
      return;
    }

    try {
      // Use the already uploaded mediaId
      await patchUser(nickname, description, uploadedMediaId);

      const updatedUser = await getUsers(String(profileUserId), true);
      if (updatedUser) {
        useAuthStore.getState().setUserInfo(updatedUser);
      }

      navigate(`/user/${profileUserId}`, { replace: true });
    } catch (err) {
      console.error("Failed to update profile", err);
      alert("프로필 수정에 실패했습니다.");
    }
  };

  if (isLoading) return <div className="p-10 text-center">Loading...</div>;

  const getProfileSrc = (src: string | null) => {
    if (!src) return DefaultProfileIcon;
    if (src.startsWith("data:")) return src;
    if (src.startsWith("http")) return src;
    return `https://${src}`;
  };

  return (
    <div className={isApp ? "min-h-screen bg-[#f7f4ee]" : ""}>
      {/* APP Header */}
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
            disabled={!canSave}
            className={`text-sm font-extrabold ${!canSave ? "text-gray-400" : "text-black/80"}`}
          >
            저장
          </button>
        </div>
      )}

      {/* WEB Header */}
      {!isApp && (
        <h1 className="mb-4 text-2xl text-left font-extrabold text-black">
          내 정보 수정
        </h1>
      )}

      <div className={isApp ? "px-4 py-4" : ""}>
        <div
          className={`
            w-full bg-white rounded-xl border border-grayscale-light
            ${isApp ? "p-5 pb-3" : "p-10"}
          `}
        >
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Profile Image */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={openPicker}
                className="w-26 h-26 rounded-full border border-grayscale-warm/60 overflow-hidden flex items-center justify-center bg-gray-300"
              >
                <img
                  src={getProfileSrc(previewImage)}
                  alt="프로필"
                  className="w-full h-full object-cover"
                />
              </button>

              <button
                type="button"
                onClick={openPicker}
                className="absolute -right-1 -bottom-1 w-10 h-10 rounded-full flex items-center justify-center bg-white shadow-sm z-10 overflow-hidden"
              >
                <img src={CameraIcon} alt="사진 선택" className="w-full h-full object-cover" />
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                className="hidden"
                onChange={onFileChange}
              />
            </div>

            {/* Form Fields */}
            <div className="flex-1 w-full flex flex-col gap-6">
              {/* Nickname */}
              <div>
                <label className="block text-sm font-normal text-black/60 mb-2 text-left">
                  닉네임
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <input
                      value={nickname}
                      maxLength={20}
                      onChange={handleNicknameChange}
                      placeholder="닉네임을 입력해주세요."
                      className={`
                        w-full h-12 pl-4 pr-12 rounded-xl border focus:outline-none focus:ring-1 font-bold
                        ${!isNicknameFormatValid ? "border-red-500 focus:ring-red-500" : "border-grayscale-light focus:ring-grayscale-warm/60"}
                      `}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-grayscale-muted">
                      {nickname.length}/20
                    </span>
                  </div>
                  <div className="w-24 h-12">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleCheckNickname}
                      disabled={!isNicknameFormatValid || !nickname || nickname === initialNickname || isAvailable === true}
                    >
                      중복확인
                    </Button>
                  </div>
                </div>
                {/* Status Message */}
                <div className="min-h-[1.5rem] text-left leading-5 mt-1">
                  {!isNicknameFormatValid && nicknameMessage && (
                    <span className="text-xs text-red-500">{nicknameMessage}</span>
                  )}
                  {isNicknameFormatValid && isAvailable !== null && (
                    <span className={`text-xs ${isAvailable ? "text-blue-500" : "text-red-500"}`}>
                      {nicknameMessage}
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-normal text-black/60 mb-2 text-left">
                  소개
                </label>
                <div className="relative">
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={100}
                    placeholder="자기소개를 입력해주세요."
                    className="w-full h-32 p-4 rounded-xl border border-grayscale-light focus:outline-none focus:ring-1 focus:ring-grayscale-warm/60 resize-none"
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-grayscale-muted">
                    {description.length}/100
                  </div>
                </div>
              </div>

              {!isApp && (
                <div className="flex justify-end mt-4">
                  <div className="w-24">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleDone}
                      disabled={!canSave}
                    >
                      저장
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserEditPage;
