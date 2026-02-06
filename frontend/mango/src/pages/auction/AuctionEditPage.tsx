import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams, useLocation, useBlocker } from "react-router-dom";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";
import { postMedia, getMediaDetail } from "../../service/media/fetchMedia";
import {
  getAuctionDetail,
  patchAuction,
} from "../../service/auction/auctions/fetchAuctionById";
import { postAssistant } from "../../service/ai/fetchAssistant";
import MediaUploadLoadingModal from "../../components/modal/MediaUploadLoadingModal";

interface PreviewProps {
  url: string;
  FileType: MediaType;
}

type UploadItem = {
  file?: File;
  preview: PreviewProps;
  id?: number;
};

const AuctionEditPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  //#region 상태 관리
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDisabled, setIsDisabled] = useState(true);

  // 상품 상태
  const [items, setItems] = useState<UploadItem[]>([]);
  const [mediaIds, setMediaIds] = useState<number[]>([]);
  const [uploading, setUploading] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState(0);
  const [freshness, setFreshness] = useState(50);

  // 경매 상태
  const [startDate, setStartDate] = useState("");
  const [startPrice, setStartPrice] = useState<number>(0);
  const [minPrice, setMinPrice] = useState<number>(0);

  // 에러 메시지 상태
  const [titleError, setTitleError] = useState("");
  const [descError, setDescError] = useState("");
  const [dateError, setDateError] = useState("");
  const [startPriceError, setStartPriceError] = useState("");
  const [minPriceError, setMinPriceError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [itemsError, setItemsError] = useState("");

  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const stateDetail = location.state?.detail;

  // Refs
  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const [hasEntered, setHasEntered] = useState(false);

  //#endregion

  const hasCheckedRef = useRef(false);

  useEffect(() => {
    const initFromData = (data: any) => {
      setTitle(data.title);
      setDescription(data.description);
      setSelected(data.category?.id || data.categoryId || 0);
      setFreshness(data.freshness);
      if (data.startAt) {
        setStartDate(data.startAt.slice(0, 16));
      }
      setStartPrice(data.startPrice);
      setMinPrice(data.minPrice);
    };

    if (stateDetail) {
      initFromData(stateDetail);
    }

    const fetchDetail = async () => {
      if (!id || hasCheckedRef.current) return;
      hasCheckedRef.current = true; // 비동기 함수 시작 시점에 즉시 플래그 설정하여 중복 실행 방지

      try {
        const data = await getAuctionDetail(id);

        // 1. 소유자 권한 검증
        if (!data.isOwner) {
          alert("수정 권한이 없습니다.");
          navigate("/auction", { replace: true });
          return;
        }

        // 2. 상태 검증: READY 상태가 아니면 수정 페이지 진입 차단
        if (data.auctionStatus !== "READY") {
          alert("경매 임박 또는 진행 중에는 정보를 수정할 수 없습니다.");
          navigate(`/auction/detail/${id}`, { replace: true });
          return;
        }

        initFromData(data);

        // 기존 미디어 처리
        const mediaIdList = data.media.map((m) => m.mediaId);
        const mediaDetails = await Promise.all(
          mediaIdList.map((mid) => getMediaDetail(mid)),
        );

        const existingItems: UploadItem[] = mediaDetails.map((m) => ({
          preview: {
            url: m.type === "VIDEO" ? m.thumbnailPath : m.path,
            FileType: m.type,
          },
          id: m.id,
        }));
        setItems(existingItems);
        setMediaIds(mediaIdList);
      } catch (err) {
        console.error("경매 정보 로드 실패", err);
        alert("정보를 불러오는데 실패했습니다.");
        navigate("/auction", { replace: true });
      } finally {
        setLoading(false);
        // Auto-resize description after data load
        setTimeout(() => {
          if (descriptionRef.current) {
            descriptionRef.current.style.height = "auto";
            descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
          }
        }, 0);
      }
    };

    fetchDetail();
  }, [id, navigate]);

  const MAX_COUNT = 5;
  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const currentCount = items.length;
    const availableCount = MAX_COUNT - currentCount;

    const fileList = Array.from(e.target.files);

    // 1. Extension & Type Validation (게시판 동기화)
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
        alert(`이미지 용량은 10MB를 초과할 수 없습니다: ${file.name}`);
        continue;
      }
      if (isVideo && file.size > MAX_VIDEO_SIZE) {
        alert(`영상 용량은 200MB를 초과할 수 없습니다: ${file.name}`);
        continue;
      }

      // 4. Content Validation (Security Scan)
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

        // Strict Structural Validation (Block Polyglots & Hidden Data)
        const isStrictlyValid = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = (evt) => {
            if (!evt.target?.result) return resolve(false);
            const data = new Uint8Array(evt.target.result as ArrayBuffer);
            const hex = Array.from(data.slice(0, 100)).map(b => b.toString(16).padStart(2, '0')).join("");

            if (hex.startsWith("89504e47")) {
              let iendPos = -1;
              for (let i = data.length - 8; i >= 0; i--) {
                if (data[i] === 0x49 && data[i + 1] === 0x45 && data[i + 2] === 0x4e && data[i + 3] === 0x44) {
                  iendPos = i; break;
                }
              }
              if (iendPos === -1 || iendPos + 8 < data.length) return resolve(false);
            }

            if (hex.startsWith("ffd8")) {
              if (data[data.length - 2] !== 0xff || data[data.length - 1] !== 0xd9) return resolve(false);
            }

            const scanBuffer = data.slice(0, 16384);
            const content = String.fromCharCode.apply(null, Array.from(scanBuffer) as any);
            const maliciousPayloads = ["PK\x03\x04", "%PDF", "<?php", "<script", "eval("];
            for (const payload of maliciousPayloads) {
              if (content.includes(payload)) return resolve(false);
            }

            const forgeMarkers = ["asdf", "hi.st"];
            const foundMarkers = forgeMarkers.filter(m => content.includes(m));
            if (foundMarkers.length >= 2) return resolve(false);

            resolve(true);
          };
          reader.onerror = () => resolve(false);
          reader.readAsArrayBuffer(file);
        });

        if (!isStrictlyValid) {
          alert(`보안 정책에 따라 변조된 파일은 업로드할 수 없습니다: ${file.name}`);
          continue;
        }

        // 5. Image Rendering Check
        const isValidImage = await new Promise<boolean>((resolve) => {
          const img = new Image();
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = URL.createObjectURL(file);
        });

        if (!isValidImage) {
          alert(`올바르지 않은 이미지 파일입니다: ${file.name}`);
          continue;
        }

        validFiles.push(file);
      } else if (isVideo) {
        // Video Security Validation (Surgical Deep Scan)
        const isSecureVideo = await new Promise<boolean>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = async (evt) => {
            if (!evt.target?.result) return resolve(false);
            const data = new Uint8Array(evt.target.result as ArrayBuffer);

            // 4-1. Video Magic Number (MP4 ftyp)
            const headerHex = Array.from(data.slice(4, 8)).map(b => b.toString(16).padStart(2, '0')).join("");
            if (headerHex !== "66747970") return resolve(false);

            // 4-2. Surgical Deep Scan (First 16KB)
            const first16KB = String.fromCharCode.apply(null, Array.from(data.slice(0, 16384)) as any);
            const maliciousPayloads = ["PK\x03\x04", "%PDF", "<?php", "<script", "eval("];
            for (const payload of maliciousPayloads) {
              if (first16KB.includes(payload)) return resolve(false);
            }

            // 4-3. Surgical Deep Scan (Last 16KB)
            const lastChunk = file.slice(Math.max(0, file.size - 16384));
            const lastData = await new Promise<Uint8Array>((res) => {
              const r = new FileReader(); r.onload = (e) => res(new Uint8Array(e.target?.result as ArrayBuffer)); r.readAsArrayBuffer(lastChunk);
            });
            const last16KB = String.fromCharCode.apply(null, Array.from(lastData) as any);
            for (const payload of maliciousPayloads) {
              if (last16KB.includes(payload)) return resolve(false);
            }
            resolve(true);
          };
          reader.onerror = () => resolve(false);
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

    // Validation: The first item MUST be an image (기존 첫 번째 아이템이 있고 새로 추가되는 첫 번째가 이미지여야 함)
    if (currentCount === 0 && !targetFiles[0].type.startsWith("image/")) {
      alert("첫 번째 미디어는 반드시 사진이어야 합니다.");
      e.target.value = "";
      return;
    }

    const newItems: UploadItem[] = targetFiles.map((file) => ({
      file,
      preview: {
        url: URL.createObjectURL(file),
        FileType: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
      },
    }));

    setItems((prev) => [...prev, ...newItems]);

    try {
      setUploading(true);
      const uploadedMediaIds = await postMedia(targetFiles);
      setMediaIds((prev) => [...prev, ...uploadedMediaIds]);
    } catch (err) {
      console.error("미디어 업로드 실패", err);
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
      const itemToDelete = prev[index];
      if (itemToDelete.preview.url.startsWith("blob:")) {
        URL.revokeObjectURL(itemToDelete.preview.url);
      }
      return prev.filter((_, i) => i !== index);
    });

    // index가 mediaIds와 일치한다고 가정하거나, UploadItem에 id를 저장해서 필터링
    // 여기서는 items와 mediaIds 배열의 순서가 불일치할 수 있으므로 주의 필요
    // 사실 items의 순서대로 mediaIds가 쌓이므로 index로 지워도 되지만,
    // 초기 로딩된 items와 이후 추가된 items가 섞여있으므로 id 기반 처리가 안전함
    setMediaIds((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || uploading) return;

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

    if (!description.trim()) {
      setDescError("설명은 필수입니다.");
      isValid = false;
    } else if (description.length > 800) {
      setDescError("설명은 800자 이내여야 합니다.");
      isValid = false;
    } else {
      setDescError("");
    }

    if (selected === 0) {
      setCategoryError("카테고리를 선택해주세요.");
      isValid = false;
    } else {
      setCategoryError("");
    }

    if (!startDate) {
      setDateError("경매 시작 시간을 선택해주세요.");
      isValid = false;
    } else {
      const selectedDate = new Date(startDate);
      const minValidDate = new Date();
      minValidDate.setMinutes(minValidDate.getMinutes() + 2); // 2 min buffer
      const maxValidDate = new Date();
      maxValidDate.setMonth(maxValidDate.getMonth() + 3);

      if (selectedDate < minValidDate) {
        setDateError("경매 시작은 현재로부터 최소 2분 이후여야 합니다.");
        isValid = false;
      } else if (selectedDate > maxValidDate) {
        setDateError("경매 시작일은 현재로부터 3개월 이내여야 합니다.");
        isValid = false;
      } else {
        setDateError("");
      }
    }

    if (startPrice < 1000) {
      setStartPriceError("시작가는 1,000원 이상이어야 합니다.");
      isValid = false;
    } else if (startPrice > 10000000) {
      setStartPriceError("최대 가능 금액은 10,000,000원입니다.");
      isValid = false;
    } else {
      setStartPriceError("");
    }

    const minDiff = startPrice * 0.1;
    if (startPrice > 0 && minPrice >= 0) {
      if (startPrice <= minPrice) {
        setMinPriceError("시작가는 종료가보다 커야 합니다.");
        isValid = false;
      } else if (startPrice - minPrice < minDiff) {
        setMinPriceError("종료가는 시작가의 90% 이하여야 합니다.");
        isValid = false;
      } else {
        setMinPriceError("");
      }
    }

    if (items.length === 0) {
      setItemsError("최소 한 개의 이미지를 업로드해주세요.");
      isValid = false;
    } else if (items[0].preview.FileType !== "IMAGE") {
      setItemsError("첫 번째 파일은 반드시 이미지여야 합니다.");
      isValid = false;
    } else {
      setItemsError("");
    }

    if (!isValid) return;

    if (!id) return;

    setIsSubmitting(true);
    try {
      await patchAuction(
        id,
        selected,
        title,
        description,
        startPrice,
        minPrice,
        startDate,
        freshness,
        mediaIds,
      );
      alert("수정이 완료되었습니다.");
      navigate(`/auction/detail/${id}`);
    } catch (error: any) {
      console.error("수정 실패", error);
      const serverMessage = error.response?.data?.message;
      const code = error.response?.data?.code;

      alert(serverMessage || "수정에 실패했습니다. 다시 시도해주세요.");

      // 이미 진행 중인 경우 상세 페이지로 이동하여 상태 확인 유도
      if (code === "AUCTION_IN_PROGRESS") {
        navigate(`/auction/detail/${id}`, { replace: true });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAiDraft = async () => {
    if (items.length === 0 || mediaIds.length === 0 || isAiLoading) return;

    try {
      setIsAiLoading(true);

      // 1. Check Media Status
      // The first item in `items` corresponds to `mediaIds[0]` usually, 
      // but to be safe we check the first mediaId which is the representative image.
      const targetMediaId = mediaIds[0];
      const mediaDetail = await getMediaDetail(targetMediaId);

      if (mediaDetail.status !== "COMPLETED") {
        alert("미디어가 아직 처리 중입니다. 잠시 후 다시 시도해주세요.");
        return;
      }

      // 2. Fetch AI draft
      const draft = await postAssistant(mediaDetail.path);

      // 3. Update Title & Content (Truncate if necessary)
      setTitle(draft.title.slice(0, 30));
      setDescription(draft.content.slice(0, 800));

      // Auto-resize textarea after AI draft content fill
      if (descriptionRef.current) {
        setTimeout(() => {
          if (descriptionRef.current) {
            descriptionRef.current.style.height = "auto";
            descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
          }
        }, 0);
      }

      // 4. Map Category
      if (draft.category && categories) {
        const matched = categories.find((c: any) =>
          c.name.replace(/\s+/g, "") === draft.category.replace(/\s+/g, "") ||
          draft.category.includes(c.name) ||
          c.name.includes(draft.category)
        );
        if (matched) {
          setSelected(matched.id);
        }
      }
    } catch (err) {
      console.error("AI 초안 생성 실패", err);
      alert("AI 초안을 생성하는 중 문제가 발생했습니다.");
    } finally {
      setIsAiLoading(false);
    }
  };


  // Navigation guard
  useEffect(() => {
    const isDirty = (title.trim() !== "" || description.trim() !== "" || items.length > 0 || hasEntered) && !isSubmitting;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [title, description, items, isSubmitting, hasEntered]);

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const isDirty = (title.trim() !== "" || description.trim() !== "" || items.length > 0 || hasEntered) && !isSubmitting;
    return isDirty && currentLocation.pathname !== nextLocation.pathname;
  });

  useEffect(() => {
    if (blocker.state === "blocked") {
      if (window.confirm("작성 중이던 내용이 유실됩니다. 계속하시겠습니까?")) blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);

  // Real-time validation
  useEffect(() => {
    if (title.trim() && title.length <= 30) setTitleError("");
    else if (title.length > 30) setTitleError("제목은 30자 이내여야 합니다.");
  }, [title]);

  useEffect(() => {
    if (description.trim() && description.length <= 800) setDescError("");
    else if (description.length > 800) setDescError("설명은 800자 이내여야 합니다.");
  }, [description]);

  useEffect(() => {
    if (selected !== 0) setCategoryError("");
  }, [selected]);

  useEffect(() => {
    if (startDate) {
      const selectedDate = new Date(startDate);
      const minValidDate = new Date();
      minValidDate.setMinutes(minValidDate.getMinutes() + 2);
      const maxValidDate = new Date();
      maxValidDate.setMonth(maxValidDate.getMonth() + 3);
      if (selectedDate >= minValidDate && selectedDate <= maxValidDate) setDateError("");
    }
  }, [startDate]);

  // Price Real-time validation
  useEffect(() => {
    if (startPrice > 0 && startPrice < 1000) {
      setStartPriceError("시작가는 1,000원 이상이어야 합니다.");
    } else if (startPrice >= 10000000) {
      setStartPriceError("최대 가능 금액은 10,000,000원입니다.");
    } else {
      setStartPriceError("");
    }
  }, [startPrice]);

  useEffect(() => {
    const minDiff = startPrice * 0.1;
    if (startPrice > 0 && minPrice >= 0) {
      if (startPrice > minPrice && startPrice - minPrice >= minDiff) setMinPriceError("");
    }
  }, [startPrice, minPrice]);

  useEffect(() => {
    if (items.length > 0 && items[0].preview.FileType === "IMAGE") setItemsError("");
  }, [items]);

  useEffect(() => {
    setIsDisabled(isSubmitting || uploading || isAiLoading);
  }, [isSubmitting, uploading, isAiLoading]);

  const { categories, isLoading: isCategoryLoading } = useCategories();

  // Helper for datetime-local min attribute
  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 3);
    return now.toISOString().slice(0, 16);
  };

  const handlePriceKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-", "."].includes(e.key)) {
      e.preventDefault();
    }
  };

  const handlePriceChange = (value: string, setter: (n: number) => void, max: number) => {
    const cleanValue = value.replace(/\D/g, "");
    const num = Number(cleanValue) || 0;
    if (num > max) {
      setter(max);
    } else {
      setter(num);
    }
  };

  const handlePriceBlur = (value: number, setter: (n: number) => void) => {
    // Truncate ones place on blur
    const rounded = Math.floor(value / 10) * 10;
    setter(rounded);
  };

  const handlePriceFocustAtZero = (e: React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    if (input.value === "0") {
      setTimeout(() => {
        input.setSelectionRange(0, 0);
      }, 0);
    }
  };
  // const { isAllCompleted } = useMediaStatus(mediaIds);

  if (loading || isCategoryLoading) return <div>로딩 중. . .</div>;

  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form
          id="edit-auction"
          onSubmit={handleUpdateItem}
          className="w-full lg:max-w-150"
        >
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <div className="flex items-center justify-between">
              <h1 className="text-xl text-left">상품정보 수정</h1>
              {items.length > 0 && items[0].preview.FileType === "IMAGE" ? (
                <button
                  type="button"
                  onClick={handleAiDraft}
                  disabled={isAiLoading || uploading}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-accent text-white text-base font-bold transition hover:bg-primary-accent/90 disabled:opacity-50"
                >
                  {isAiLoading ? (
                    <span className="animate-pulse">AI 분석 중...</span>
                  ) : (
                    <>
                      <img
                        src="/icons/auction/upload/aiIcon.svg"
                        alt="ai"
                        className="size-5 brightness-0 invert"
                        onError={(e) => (e.currentTarget.style.display = "none")}
                      />
                      <span>AI 초안 작성</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>

            {/** 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {items.length < 5 && (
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
                      {items.length}/5
                    </p>
                  </div>
                </label>
              )}

              {/* 미리보기 리스트 */}
              {items.map((item, index) => (
                <div
                  key={item.preview.url}
                  className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                >
                  {item.preview.FileType === "IMAGE" ? (
                    <img
                      src={
                        item.preview.url.startsWith("blob:")
                          ? item.preview.url
                          : `https://${item.preview.url}`
                      }
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      {item.preview.url.startsWith("blob:") ? (
                        <video
                          src={item.preview.url}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={`https://${item.preview.url}`}
                          alt="preview"
                          className="w-full h-full object-cover"
                        />
                      )}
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
                accept="image/jpeg,image/png,image/jpg,video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm"
                onChange={handleAddFiles}
              />
            </div>
            <div className="min-h-[1.25rem]">
              {itemsError && <p className="text-red-500 text-xs text-left px-1 mt-1">{itemsError}</p>}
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
              <label htmlFor="description" className="text-left w-full flex justify-between">
                <span>설명</span>
                <span className={`text-xs font-normal ${description.length >= 800 ? "text-red-500" : "text-grayscale-default"}`}>
                  ({description.length}/800)
                </span>
              </label>
              <textarea
                id="description"
                ref={descriptionRef}
                value={description}
                placeholder="설명을 입력해주세요."
                className="p-3 min-h-[140px] max-h-[288px] overflow-y-auto resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => {
                  setDescription(e.currentTarget.value.slice(0, 800));
                  if (descriptionRef.current) {
                    descriptionRef.current.style.height = "auto";
                    descriptionRef.current.style.height = `${descriptionRef.current.scrollHeight}px`;
                  }
                }}
                onFocus={() => setHasEntered(true)}
              ></textarea>
              <div className="min-h-[1.25rem]">
                {descError && <p className="text-red-500 text-xs text-left px-1">{descError}</p>}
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
                onFocus={() => setHasEntered(true)}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal bg-white"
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

            <div className="flex flex-col gap-2 py-4">
              <div className="flex justify-between pb-2">
                <label htmlFor="freshness">신선도</label>
                <span className="text-primary-accent">{freshness}%</span>
              </div>
              <div className="flex font-normal text-sm">
                <div className="flex-1/3 text-left">조금 시들해요</div>
                <div className="flex-1/3 text-center">딱 적당해요</div>
                <div className="flex-1/3 text-right">신선 그 자체!</div>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={freshness}
                style={{ "--p": `${freshness}%` } as React.CSSProperties}
                onInput={(e) => {
                  const target = e.currentTarget;
                  const percent =
                    ((+target.value - +target.min) /
                      (+target.max - +target.min)) *
                    100;
                  target.style.setProperty("--p", `${percent}%`);
                }}
                onChange={(e) => setFreshness(Number(e.currentTarget.value))}
                className="
                h-2 rounded-full appearance-none
                bg-[linear-gradient(to_right,#FFE283_0%,#FFE283_var(--p),#ececec_var(--p),#ececec_100%)]
                accent-primary-accent
              "
              />
            </div>
          </section>

          <section className="flex flex-col gap-4 py-3 font-bold">
            <h1 className="text-xl text-left">경매정보 수정</h1>

            <div className="flex flex-col gap-2">
              <label htmlFor="startDate" className="text-left">
                경매 일정
              </label>
              <input
                id="startDate"
                ref={dateRef}
                type="datetime-local"
                value={startDate}
                min={getMinDateTime()}
                onChange={(e) => setStartDate(e.currentTarget.value)}
                onFocus={() => setHasEntered(true)}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal accent-primary-accent"
              />
              <div className="min-h-[1.25rem]">
                {dateError && <p className="text-red-500 text-xs text-left px-1">{dateError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="startPrice" className="text-left">
                시작가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="startPrice"
                  type="text"
                  inputMode="numeric"
                  className="flex-1 outline-none mr-5"
                  value={startPrice}
                  onKeyDown={handlePriceKeyDown}
                  onChange={(e) => handlePriceChange(e.currentTarget.value, setStartPrice, 10000000)}
                  onBlur={() => handlePriceBlur(startPrice, setStartPrice)}
                  onFocus={(e) => {
                    handlePriceFocustAtZero(e);
                    setHasEntered(true);
                  }}
                  onClick={handlePriceFocustAtZero}
                />
                <span className="absolute right-4">원</span>
              </div>
              <div className="min-h-[1.25rem]">
                {startPriceError && <p className="text-red-500 text-xs text-left px-1">{startPriceError}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="minPrice" className="text-left">
                종료가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="minPrice"
                  type="text"
                  inputMode="numeric"
                  className="flex-1 outline-none mr-5"
                  value={minPrice}
                  onKeyDown={handlePriceKeyDown}
                  onChange={(e) => handlePriceChange(e.currentTarget.value, setMinPrice, 9000000)}
                  onBlur={() => handlePriceBlur(minPrice, setMinPrice)}
                  onFocus={(e) => {
                    handlePriceFocustAtZero(e);
                    setHasEntered(true);
                  }}
                  onClick={handlePriceFocustAtZero}
                />
                <span className="absolute right-4">원</span>
              </div>
              <div className="min-h-[1.25rem]">
                {minPriceError && <p className="text-red-500 text-xs text-left px-1">{minPriceError}</p>}
              </div>
            </div>
          </section>

          <Button
            formId="edit-auction"
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            수정 완료하기
          </Button>
        </form>
      </main>

      <div className="fixed inset-x-0 bottom-0 p-3 z-100 bg-white border border-transparent border-t-grayscale-border lg:hidden">
        <Button formId="edit-auction" disabled={isDisabled}>
          수정 완료하기
        </Button>
      </div>
      <MediaUploadLoadingModal isOpen={uploading} />
      <MediaUploadLoadingModal
        isOpen={isAiLoading}
        message="AI가 내용을 작성 중입니다..."
        subMessage="잠시만 기다려주세요"
      />
    </>
  );
};

export default AuctionEditPage;
