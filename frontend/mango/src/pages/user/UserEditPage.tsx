import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import useIsApp from "./UserPageApp";
import DefaultProfileIcon from "/icons/user/defaultProfile.svg";
import CameraIcon from "/icons/user/camera.svg";
import Button from "../../components/buttons/Button";
import { getUsers, patchUser } from "../../service/core/users/fetchUsers";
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
  // Ensure we only edit our own profile
  const isMyPage = profileUserId === myId;

  const [isLoading, setIsLoading] = useState(true);
  const [nickname, setNickname] = useState("");
  const [description, setDescription] = useState("");
  // preview url
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  // actual file to upload
  const [editFile, setEditFile] = useState<File | null>(null);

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
        // fetching my own profile
        const data = await getUsers(String(profileUserId), true); // isMyPage=true
        if (data) {
          setNickname(data.nickname);
          setDescription(data.description || "");
          setPreviewImage(data.profileImage || null);
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [profileUserId]);

  // File input
  const fileRef = useRef<HTMLInputElement | null>(null);
  const openPicker = () => fileRef.current?.click();

  const onFileChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setEditFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewImage(String(reader.result));
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Save
  const handleDone = async () => {
    if (!nickname.trim()) {
      alert("닉네임을 입력해주세요.");
      return;
    }

    try {
      let mediaId: number | undefined = undefined;
      // If file changed, upload it
      if (editFile) {
        const uploadedIds = await postMedia([editFile]);
        if (uploadedIds && uploadedIds.length > 0) {
          mediaId = uploadedIds[0];
        }
      }

      // Update profile
      await patchUser(nickname, description, mediaId);

      // Fetch fresh data and update store immediately
      const updatedUser = await getUsers(String(profileUserId), true);
      if (updatedUser) {
        useAuthStore.getState().setUserInfo(updatedUser);
      }

      // Go back
      navigate(`/user/${profileUserId}`, { replace: true });
    } catch (err) {
      console.error("Failed to update profile", err);
      alert("프로필 수정에 실패했습니다.");
    }
  };

  if (isLoading) return <div className="p-10 text-center">Loading...</div>;

  // Helper for image src
  const getProfileSrc = (src: string | null) => {
    if (!src) return DefaultProfileIcon;
    // if src is data url (active preview), use as is
    if (src.startsWith("data:")) return src;
    // else prepend https if not present (assuming backend returns path)
    // Adjust based on your backend logic. The UserCard logic prepends https:// if needed.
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
            className="text-sm font-extrabold text-black/80"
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
                className="w-26 h-26 rounded-full border border-grayscale-warm/60 overflow-hidden flex items-center justify-center bg-gray-50"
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
                className="absolute -right-1 -bottom-1 w-9 h-9 rounded-full flex items-center justify-center bg-white shadow-sm border border-gray-200"
              >
                <img src={CameraIcon} alt="사진 선택" className="w-6 h-6" />
              </button>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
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
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임을 입력해주세요."
                  className="w-full h-12 px-4 rounded-xl border border-grayscale-light focus:outline-none focus:ring-1 focus:ring-grayscale-warm/60 text-black font-bold"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-normal text-black/60 mb-2 text-left">
                  소개
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="자기소개를 입력해주세요."
                  className="w-full h-32 p-4 rounded-xl border border-grayscale-light focus:outline-none focus:ring-1 focus:ring-grayscale-warm/60 resize-none"
                />
              </div>

              {!isApp && (
                <div className="flex justify-end mt-4">
                  <div className="w-24">
                    <Button variant="primary" size="md" onClick={handleDone}>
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
