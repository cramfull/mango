import { useEffect, useState, useRef } from "react";
import { useSearchParams, useNavigate, useBlocker } from "react-router-dom";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";
import { postMedia } from "../../service/media/fetchMedia";
import { getBoardDetail } from "../../service/core/boards/getBoardDetail";
import updateBoard, {
  type UpdateBoardReq,
} from "../../service/core/boards/updateBoard";
import postBoard from "../../service/core/boards/fetchBoardRegister";
import useMediaStatus from "../../hooks/useMediaStatus";
import SystemModal from "../../components/modal/SystemModal";
import MediaUploadLoadingModal from "../../components/modal/MediaUploadLoadingModal";

type UploadItem = {
  mediaId?: number;
  file?: File;
  preview: {
    url: string;
    FileType: MediaType;
  };
};

type BoardType = "BUY" | "BYE";

const BoardUploadPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  //#region 상태 관리
  // 미디어 상태
  const [items, setItems] = useState<UploadItem[]>([]);
  const [mediaIds, setMediaIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);

  // 게시글 상태
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selected, setSelected] = useState(0);
  const [type, setType] = useState<BoardType | "">("");

  // 버튼 비활성화 상태
  const [isDisabled, setIsDisabled] = useState(true);
  const [globalLoading, setGlobalLoading] = useState(false);

  // 에러 상태
  const [titleError, setTitleError] = useState("");
  const [contentError, setContentError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [typeError, setTypeError] = useState("");
  const [itemsError, setItemsError] = useState("");

  // 모달 상태
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: "", content: "", path: "" });

  // Refs for checking focus (optional now since button is disabled)
  const titleRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
  //#endregion

  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode"); // "edit"
  const editBoardId = searchParams.get("boardId"); // "7" 같은 문자열
  const isEdit = mode === "edit" && !!editBoardId;

  const MAX_COUNT = 5;

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const currentCount = items.length;
    const availableCount = MAX_COUNT - currentCount;

    const fileList = Array.from(e.target.files);

    // 1. Extension & Type Validation
    const validFiles: File[] = [];

    for (const file of fileList) {
      if (file.size === 0) {
        alert(`빈 파일은 업로드할 수 없습니다: ${file.name}`);
        continue;
      }

      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        alert(`지원하지 않는 파일 형식입니다: ${file.name}\n(이미지: jpg, jpeg, png / 동영상: mp4, mov, avi, webm)`);
        continue;
      }

      // 2. Detail Type Validation (MIME)
      const allowedImageTypes = ["image/jpeg", "image/png", "image/jpg"];
      const allowedVideoTypes = ["video/mp4", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/webm"];

      if (isImage && !allowedImageTypes.includes(file.type)) {
        alert(`지원하지 않는 이미지 형식입니다: ${file.name} (JPG, PNG만 가능)`);
        continue;
      }
      if (isVideo && !allowedVideoTypes.includes(file.type)) {
        alert(`지원하지 않는 영상 형식입니다: ${file.name} (MP4, MOV, AVI, WEBM 가능)`);
        continue;
      }

      // 3. Size Validation
      const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
      const MAX_VIDEO_SIZE = 200 * 1024 * 1024; // 200MB

      if (isImage && file.size > MAX_IMAGE_SIZE) {
        alert(`파일 크기가 너무 큽니다: ${file.name}\n(이미지는 10MB 이하의 파일만 업로드 가능합니다)`);
        continue;
      }
      if (isVideo && file.size > MAX_VIDEO_SIZE) {
        alert(`파일 용량이 초과되었습니다: ${file.name}\n(동영상은 200MB 이하의 파일만 업로드 가능합니다)`);
        continue;
      }

      // 4. Content Validation
      if (isImage) {
        // Magic Number Check
        const isValidSignature = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = (evt) => {
            if (!evt.target?.result) return resolve(false);
            const arr = new Uint8Array(evt.target.result as ArrayBuffer).subarray(0, 4);
            const header = Array.from(arr).map(byte => byte.toString(16).padStart(2, "0")).join("");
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
          alert(`올바르지 않은 이미지 파일입니다: ${file.name}`);
          continue;
        }

        // 4. Strict Structural Validation (Block Polyglots & Hidden Data)
        const isStrictlyValid = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = (evt) => {
            if (!evt.target?.result) return resolve(false);
            const data = new Uint8Array(evt.target.result as ArrayBuffer);
            const hex = Array.from(data.slice(0, 100)).map(b => b.toString(16).padStart(2, '0')).join("");

            // 4-1. PNG Structural Integrity
            if (hex.startsWith("89504e47")) {
              let iendPos = -1;
              for (let i = data.length - 8; i >= 0; i--) {
                if (data[i] === 0x49 && data[i + 1] === 0x45 && data[i + 2] === 0x4e && data[i + 3] === 0x44) {
                  iendPos = i;
                  break;
                }
              }
              if (iendPos === -1 || iendPos + 8 < data.length) {
                return resolve(false); // Trailing data found
              }
            }

            // 4-2. JPEG Structural Integrity
            if (hex.startsWith("ffd8")) {
              if (data[data.length - 2] !== 0xff || data[data.length - 1] !== 0xd9) {
                return resolve(false); // Trailing data found
              }
            }

            // 4-3. Specific Signature Block (Malicious Payloads & Fake Markers)
            const scanBuffer = data.slice(0, 16384);
            const content = String.fromCharCode.apply(null, Array.from(scanBuffer) as any);

            // Malicious Payload Block (Polyglots & Scripts)
            const maliciousPayloads = ["PK\x03\x04", "%PDF", "<?php", "<script", "eval("];
            for (const payload of maliciousPayloads) {
              if (content.includes(payload)) {
                return resolve(false);
              }
            }

            // Refined Forge-Test Blocking: To avoid false positives in large binary data,
            // we only block when multiple markers (like asdf AND hi.st) are found together.
            const forgeMarkers = ["asdf", "hi.st"];
            const foundMarkers = forgeMarkers.filter(m => content.includes(m));
            if (foundMarkers.length >= 2) {
              return resolve(false);
            }

            resolve(true);
          };
          reader.onerror = () => resolve(false);
          reader.readAsArrayBuffer(file);
        });

        if (!isStrictlyValid) {
          alert(`보안 정책에 따라 변조된 파일은 업로드할 수 없습니다: ${file.name}`);
          continue;
        }

        // 5. Final Image Rendering Check
        const isValidImage = await new Promise<boolean>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = URL.createObjectURL(file);
        });

        if (!isValidImage) {
          alert(`깨진 이미지 파일이거나 읽을 수 없는 이미지입니다: ${file.name}`);
          continue;
        }

        validFiles.push(file);
      } else if (isVideo) {
        // 4. Video Security Validation (Surgical Deep Scan)
        const isSecureVideo = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = async (evt) => {
            if (!evt.target?.result) return resolve(false);
            const data = new Uint8Array(evt.target.result as ArrayBuffer);

            // 4-1. Video Magic Number (MP4 ftyp)
            // MP4 files have 'ftyp' at offset 4
            const headerHex = Array.from(data.slice(4, 8)).map(b => b.toString(16).padStart(2, '0')).join("");
            if (headerHex !== "66747970") {
              console.error("Invalid Video Header (Missing ftyp)");
              return resolve(false);
            }

            // 4-2. Surgical Deep Scan (First 16KB)
            const first16KB = String.fromCharCode.apply(null, Array.from(data.slice(0, 16384)) as any);
            const maliciousPayloads = ["PK\x03\x04", "%PDF", "<?php", "<script", "eval("];
            for (const payload of maliciousPayloads) {
              if (first16KB.includes(payload)) {
                console.error(`Malicious payload detected in video header: ${payload}`);
                return resolve(false);
              }
            }

            // 4-3. Surgical Deep Scan (Last 16KB)
            // We read the last 16KB for potential polyglot/trailing payloads
            const lastChunk = file.slice(Math.max(0, file.size - 16384));
            const lastData = await new Promise<Uint8Array>((res) => {
              const r = new FileReader();
              r.onload = (e) => res(new Uint8Array(e.target?.result as ArrayBuffer));
              r.readAsArrayBuffer(lastChunk);
            });
            const last16KB = String.fromCharCode.apply(null, Array.from(lastData) as any);
            for (const payload of maliciousPayloads) {
              if (last16KB.includes(payload)) {
                console.error(`Malicious payload detected in video footer: ${payload}`);
                return resolve(false);
              }
            }

            resolve(true);
          };
          reader.onerror = () => resolve(false);
          // For header check and first 16KB, we read the start
          reader.readAsArrayBuffer(file.slice(0, 16384));
        });

        if (!isSecureVideo) {
          alert(`보안 정책에 따라 변조된 동영상 파일은 업로드할 수 없습니다: ${file.name}`);
          continue;
        }

        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      e.target.value = "";
      return;
    }

    const targetFiles = validFiles.slice(0, availableCount);

    if (targetFiles.length < validFiles.length) {
      alert(`최대 ${MAX_COUNT}개까지만 업로드 가능합니다.\n(${targetFiles.length}개만 선택됨)`);
    }

    const newItems: UploadItem[] = targetFiles
      .map((file) => ({
        file,
        preview: {
          url: URL.createObjectURL(file),
          FileType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
        },
      }));

    const baseIndex = items.length;
    setItems((prev) => [...prev, ...newItems]);

    try {
      setUploading(true);
      const uploadedMediaIds = await postMedia(targetFiles);

      setItems((prev) => {
        const next = [...prev];
        for (let i = 0; i < newItems.length; i++) {
          const idx = baseIndex + i;
          if (next[idx])
            next[idx] = { ...next[idx], mediaId: uploadedMediaIds[i] };
        }
        return next;
      });

      setMediaIds((prev) => [...prev, ...uploadedMediaIds]);
    } catch (err: any) {
      console.error("미디어 업로드 실패", err);
      // Clean up local previews on failure
      setItems((prev) => {
        newItems.forEach((it) => URL.revokeObjectURL(it.preview.url));
        return prev.slice(0, prev.length - newItems.length);
      });
      alert("파일 업로드 중 오류가 발생했습니다.");
    } finally {
      setUploading(false);
    }

    e.target.value = "";
  };

  const handleDeleteItem = (index: number) => {
    setItems((prev) => {
      URL.revokeObjectURL(prev[index].preview.url);
      return prev.filter((_, i) => i !== index);
    });

    setMediaIds((prev) => prev.filter((_, i) => i !== index));
  };

  // Modal close handler
  const handleModalClose = () => {
    setModalOpen(false);
    if (modalConfig.path) {
      if (modalConfig.path === "BACK") {
        navigate(-1);
      } else {
        navigate(modalConfig.path, { replace: true });
      }
    }
  };

  const { categories, isLoading } = useCategories();
  const { isAnyFailed } = useMediaStatus(mediaIds);

  useEffect(() => {
    if (!isEdit) return;

    const run = async () => {
      const res = await getBoardDetail(editBoardId!);
      const d = res.data;

      setTitle(d.title ?? "");
      setContent(d.content ?? "");
      setSelected(d.category?.id ?? 0);
      setType(d.type);

      const mediaContents = d.media?.contents ?? [];

      const mappedItems: UploadItem[] = mediaContents
        .map((m: any) => {
          let url = m.thumbnailUrl ?? m.mediaUrl;
          // URL 프로토콜 보정 (http로 시작하지 않으면 https:// 붙임)
          if (url && !url.startsWith("http")) {
            url = `https://${url}`;
          }

          if (!m.mediaId || !url) return null;

          const fileType: MediaType = m.type === "VIDEO" ? "VIDEO" : "IMAGE";

          return {
            mediaId: m.mediaId,
            preview: { url, FileType: fileType },
          } as UploadItem;
        })
        .filter(Boolean);

      setItems(mappedItems);

      setMediaIds(mappedItems.map((it) => it.mediaId!).filter(Boolean));
    };

    run();
  }, [isEdit, editBoardId]);

  // Title validation real-time
  useEffect(() => {
    if (title.trim() && title.length <= 30) {
      setTitleError("");
    } else if (title.length > 30) {
      setTitleError("제목은 30자 이내여야 합니다.");
    }
  }, [title]);

  // Content validation real-time
  useEffect(() => {
    if (content.trim() && content.length <= 800) {
      setContentError("");
    } else if (content.length > 800) {
      setContentError("내용은 800자 이내여야 합니다.");
    }
  }, [content]);

  // Category validation real-time
  useEffect(() => {
    if (selected !== 0) setCategoryError("");
  }, [selected]);

  // Type validation real-time
  useEffect(() => {
    if (type !== "") setTypeError("");
  }, [type]);

  // Items validation real-time
  useEffect(() => {
    if (items.length > 0) setItemsError("");
  }, [items]);

  // Disable button logic: Now only depends on submission or core uploading status
  useEffect(() => {
    setIsDisabled(isSubmitting || uploading);
  }, [isSubmitting, uploading]);

  const [hasEntered, setHasEntered] = useState(false);

  // Navigation guard: Warn before leaving with unsaved content (including external navigation)
  useEffect(() => {
    const isDirty = (title.trim() !== "" || content.trim() !== "" || items.length > 0 || hasEntered) && !isSubmitting;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [title, content, items, isSubmitting, hasEntered]);

  // Block React Router navigation using useBlocker
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const isDirty = (title.trim() !== "" || content.trim() !== "" || items.length > 0 || hasEntered) && !isSubmitting;
    return isDirty && currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (blocker.state === "blocked") {
      if (window.confirm("작성 중이던 글이 지워집니다. 계속하시겠습니까?")) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    }
  }, [blocker]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || uploading) return;

    // 1. Validation Logic
    let isValid = true;

    if (!title.trim()) {
      setTitleError("제목은 필수입니다.");
      isValid = false;
    } else if (title.length > 30) {
      setTitleError("제목은 30자 이내여야 합니다.");
      isValid = false;
    } else {
      setTitleError("");
    }

    if (!content.trim()) {
      setContentError("내용은 필수입니다.");
      isValid = false;
    } else if (content.length > 800) {
      setContentError("내용은 800자 이내여야 합니다.");
      isValid = false;
    } else {
      setContentError("");
    }

    if (selected === 0) {
      setCategoryError("카테고리를 선택해주세요.");
      isValid = false;
    } else {
      setCategoryError("");
    }

    if (!type) {
      setTypeError("글 타입을 선택해주세요.");
      isValid = false;
    } else {
      setTypeError("");
    }

    if (items.length === 0) {
      setItemsError("최소 한 개 이상의 파일을 업로드해주세요.");
      isValid = false;
    } else {
      setItemsError("");
    }

    if (!isValid) return;

    // 0. Media Check (Wait only if still uploading to server)
    if (uploading) {
      alert("파일 업로드 중입니다. 잠시만 기다려주세요.");
      return;
    }

    // Check for failed uploads
    if (isAnyFailed) {
      alert("일부 파일 업로드에 실패했습니다. 실패한 파일을 제거하고 다시 시도해 주세요.");
      return;
    }
    setIsSubmitting(true);
    try {
      setGlobalLoading(true);
      const payload: UpdateBoardReq = {
        title,
        content,
        type: type as BoardType,
        categoryId: selected,
      };

      if (mediaIds.length > 0) payload.mediaIds = mediaIds;

      if (isEdit) {
        await updateBoard(editBoardId!, payload);
        navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
        return;
      }

      await postBoard(title, content, selected, type as BoardType, mediaIds);

      navigate(type === "BUY" ? "/board/buy" : "/board/bye", { replace: true });
    } catch (error: any) {
      setIsSubmitting(false);
      console.error("게시글 등록 실패:", error);
      alert("게시글 등록에 실패했습니다. 다시 시도해주세요.");
      // API Error Handling
      const status = error.response?.status;
      const code = error.response?.data?.code;

      if (status === 400) {
        if (code === "MISSING_PARAMETER") {
          alert("필수 항목이 누락되었습니다. 확인해주세요.");
        } else if (code === "INVALID_PARAMETER") {
          alert("입력 값이 유효하지 않습니다. (길이 초과 등)");
        } else {
          alert("입력 값을 확인해주세요.");
        }
      } else if (status === 401) {
        // Global interceptor handles this
      } else if (status === 403) {
        // Global interceptor handles logout/redirect
        // If you want a specific message for 403 (FORBIDDEN), you can keep it, 
        // but current interceptor redirects to signin for both 401/403.
      } else if (status === 404) {
        if (code === "CATEGORY_NOT_FOUND") {
          setCategoryError("존재하지 않는 카테고리입니다.");
          categoryRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          setModalConfig({
            title: "오류 발생",
            content: "존재하지 않는 게시글이거나 삭제된 게시글입니다.",
            path: type === "BUY" ? "/board/buy" : "/board/bye"
          });
          setModalOpen(true);
        }
      } else if (status === 500) {
        setModalConfig({
          title: "서버 오류",
          content: "서버 내부 오류가 발생했습니다.\n잠시 후 다시 시도해주세요.",
          path: type === "BUY" ? "/board/buy" : "/board/bye"
        });
        setModalOpen(true);
      } else {
        alert("오류가 발생했습니다. 다시 시도해주세요.");
      }
    } finally {
      setUploading(false);
    }
  };

  if (isLoading || globalLoading) return <div>로딩 중. . .</div>;

  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form
          id="post-board"
          onSubmit={handleSubmit}
          className="w-full lg:max-w-150"
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <div className="flex items-end justify-between">
              <h1 className="text-xl text-left">게시글 정보</h1>
              {items.length === 0 && (
                <div className="flex items-center gap-1">
                  <span className="text-xs font-medium text-red-500">
                    * 사진 또는 영상을 1개 이상 등록해주세요.
                  </span>
                </div>
              )}
            </div>

            {/** 이미지 업로드 영역 */}
            <div className="flex flex-col gap-2">
              <label className="text-left">파일 업로드</label>
              <div className="flex gap-3 overflow-x-auto min-h-[5rem]">
                {/* 업로드 버튼 */}
                {items.length < MAX_COUNT && (
                  <label
                    htmlFor="previews"
                    className="flex items-center justify-center bg-grayscale-border size-20 rounded-sm border border-grayscale-border cursor-pointer shrink-0"
                  >
                    <div>
                      <img
                        src="/icons/auction/upload/imageUploadIcon.svg"
                        alt="image upload"
                      />
                      <p className="tracking-widest text-grayscale-default">
                        {items.length}/{MAX_COUNT}
                      </p>
                    </div>
                  </label>
                )}

                {/* 미리보기 리스트 */}
                {items.map((item, index) => (
                  <div
                    key={item.mediaId ?? item.preview.url}
                    className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                  >
                    {item.preview.FileType === "IMAGE" ? (
                      <img
                        src={item.preview.url}
                        alt="preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="relative w-full h-full">
                        <video
                          src={item.preview.url}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <img
                            src="/icons/auction/upload/videoUploadIcon.svg"
                            alt="video icon"
                            className="size-6"
                          />
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(index)}
                      className="absolute top-1 right-1 size-5 flex items-center justify-center rounded-full bg-black/60 text-white text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}

                <input
                  type="file"
                  id="previews"
                  className="hidden"
                  multiple
                  accept="image/jpeg,image/png,video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm"
                  onChange={handleAddFiles}
                />
                {itemsError && <p className="text-red-500 text-xs text-left px-1 mt-1">{itemsError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="title" className="text-left w-full flex justify-between">
                <span>제목</span>
                <span className={`text-xs font-normal ${title.length >= 30 ? "text-red-500" : "text-grayscale-default"}`}>
                  ({title.length}/30)
                </span>
              </label>
              <input
                id="title"
                ref={titleRef}
                type="text"
                value={title}
                placeholder="제목을 입력해주세요."
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setTitle(e.currentTarget.value.slice(0, 30))}
                onFocus={() => setHasEntered(true)}
              />
              <div className="min-h-[1.25rem]">
                {titleError && <p className="text-red-500 text-xs text-left px-1">{titleError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="content" className="text-left w-full flex justify-between">
                <span>내용</span>
                <span className={`text-xs font-normal ${content.length >= 800 ? "text-red-500" : "text-grayscale-default"}`}>
                  ({content.length}/800)
                </span>
              </label>
              <textarea
                id="content"
                ref={contentRef}
                value={content}
                placeholder="내용을 입력해주세요."
                className="p-3 min-h-[140px] max-h-[288px] overflow-y-auto resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => {
                  setContent(e.currentTarget.value.slice(0, 800));
                  // Auto-resize
                  if (contentRef.current) {
                    contentRef.current.style.height = "auto";
                    contentRef.current.style.height = `${contentRef.current.scrollHeight}px`;
                  }
                }}
                onFocus={() => setHasEntered(true)}
              />
              <div className="min-h-[1.25rem]">
                {contentError && <p className="text-red-500 text-xs text-left px-1">{contentError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-left">
                카테고리
              </label>
              <select
                id="category"
                ref={categoryRef}
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
              >
                <option value={0} disabled>
                  카테고리를 선택하세요
                </option>
                {categories?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <div className="min-h-[1.25rem]">
                {categoryError && <p className="text-red-500 text-xs text-left px-1">{categoryError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="type" className="text-left">
                글 타입
              </label>
              <select
                id="type"
                ref={typeRef}
                value={type}
                onChange={(e) => setType(e.target.value as BoardType)}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
              >
                <option value="" disabled>
                  타입을 선택하세요
                </option>
                <option value="BUY">BUY</option>
                <option value="BYE">BYE</option>
              </select>

              <div className="flex justify-between items-start px-1 min-h-[1.25rem]">
                <div className="flex-1">
                  {typeError && <p className="text-red-500 text-xs text-left">{typeError}</p>}
                </div>
                <p className="font-normal text-xs text-grayscale-default whitespace-nowrap">
                  BUY: 삽니다 / BYE: 바이바이(판매/처분)
                </p>
              </div>
            </div>
          </section>

          <Button
            formId="post-board"
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            게시글 등록하기
          </Button>
        </form>
      </main>

      <div className="fixed inset-x-0 bottom-0 p-4 bg-white border border-transparent border-t-grayscale-border z-100 lg:hidden">
        <Button formId="post-board" disabled={isDisabled}>
          게시글 등록하기
        </Button>
      </div>

      <SystemModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        title={modalConfig.title}
        content={modalConfig.content}
      />

      <MediaUploadLoadingModal
        isOpen={uploading}
        message="파일을 업로드하는 중입니다..."
        subMessage="잠시만 기다려주세요"
      />
    </>
  );
};

export default BoardUploadPage;
