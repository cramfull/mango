import { useEffect, useState } from "react";
import Button from "../../components/buttons/Button";
import type { MediaType } from "../../type/media/mediaType";
import useCategories from "../../hooks/useCategories";

interface PreviewProps {
  url: string;
  FileType: MediaType;
}

const AuctionUploadPage = () => {
  const { categories, isLoading } = useCategories();

  //#region 상태 관리
  const [isDisabled, setIsDisabled] = useState(true);

  // 상품 상태
  const [previewList, setPreviewList] = useState<PreviewProps[]>([]);

  const [mediaList, setMediaList] = useState<Number[] | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState(0);
  const [freshness, setFreshness] = useState(50);

  // 경매 상태
  const [startDate, setStartDate] = useState("");
  const [startPrice, setStartPrice] = useState<number>();
  const [endPrice, setEndPrice] = useState<number>();

  //#endregion

  const handleAddPreview = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files; // FileList | null
    if (!files) return;

    let newPreview: PreviewProps[] = [];

    for (let i = 0; i < files.length; i++) {
      const isVideo = files[i].type.startsWith("video/");
      const isImage = files[i].type.startsWith("image/");

      if (!isVideo && !isImage) continue;

      newPreview.push({
        url: URL.createObjectURL(files[i]),
        FileType: isVideo ? "VIDEO" : "IMAGE",
      });
    }

    // 이미지 최대 5개 제한
    setPreviewList((prev) => {
      const merged = [...prev, ...newPreview].slice(0, 5);
      return merged;
    });
  };

  const handleDeletePreview = (id: number) => {
    setPreviewList((prev) => {
      // 메모리 해제
      URL.revokeObjectURL(prev[id].url);
      return prev.filter((_, index) => index !== id);
    });
  };

  useEffect(() => {
    if (
      !!previewList.length &&
      !!title &&
      !!description &&
      !!startDate &&
      !!startPrice &&
      !!endPrice
    )
      return setIsDisabled(false);
    else return setIsDisabled(true);
  });

  if (isLoading) return <div>로딩 중. . .</div>;
  return (
    <>
      <main className="px-6 flex flex-col items-center lg:py-4">
        <form className="w-full lg:max-w-150">
          <section className="flex flex-col gap-4 py-3 font-bold border border-transparent border-b-grayscale-border">
            <h1 className="text-xl text-left">상품정보</h1>

            {/** 이미지 업로드 영역 */}
            <div className="flex gap-3 overflow-x-auto">
              {/* 업로드 버튼 */}
              {previewList.length < 5 && (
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
                      {previewList.length}/5
                    </p>
                  </div>
                </label>
              )}

              {/* 미리보기 리스트 */}
              {previewList.map((item, index) => (
                <div
                  key={item.url}
                  className="relative size-20 rounded-sm border border-grayscale-border overflow-hidden shrink-0"
                >
                  {item.FileType === "IMAGE" ? (
                    <img
                      src={item.url}
                      alt="preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="relative w-full h-full">
                      <video
                        src={item.url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />

                      {/* 비디오 아이콘 오버레이 */}
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <img
                          src="/icons/auction/upload/videoUploadIcon.svg"
                          alt="video icon"
                          className="size-6"
                        />
                      </div>
                    </div>
                  )}

                  {/* 삭제 버튼 */}
                  <button
                    type="button"
                    onClick={() => handleDeletePreview(index)}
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
                onChange={handleAddPreview}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="title" className="text-left">
                제목
              </label>
              <input
                id="title"
                type="text"
                value={title}
                placeholder="제목을 입력해주세요."
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setTitle(e.currentTarget.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="description" className="text-left">
                설명
              </label>
              <textarea
                id="description"
                value={description}
                placeholder="설명을 입력해주세요."
                className="p-3 h-35 resize-none border border-grayscale-light rounded-lg outline-none font-normal"
                onChange={(e) => setDescription(e.currentTarget.value)}
              ></textarea>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="category" className="text-left">
                카테고리
              </label>
              <select
                id="category"
                value={selected}
                onChange={(e) => setSelected(Number(e.target.value))}
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal"
                required
              >
                <option value={0} disabled selected>
                  카테고리를 선택하세요
                </option>
                {categories?.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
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
                defaultValue={freshness}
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
              <div className="text-right font-normal text-sm">
                물건의 사용감에 따라 신선도를 정해주세요.
              </div>
            </div>
          </section>
          <section className="flex flex-col gap-4 py-3 font-bold">
            <h1 className="text-xl text-left">경매정보</h1>

            <div className="flex flex-col gap-2">
              <label htmlFor="startDate" className="text-left">
                경매 일정
              </label>
              <input
                id="startDate"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.currentTarget.value)}
                placeholder="날짜 및 시간 선택"
                className="p-3 border border-grayscale-light rounded-lg outline-none font-normal accent-primary-accent"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="startPrice" className="text-left">
                시작가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="startPrice"
                  type="number"
                  className="flex-1 outline-none mr-5"
                  value={startPrice !== 0 ? startPrice : ""}
                  onChange={(e) => {
                    setStartPrice(Number(e.currentTarget.value));
                  }}
                />
                <span className="absolute right-4">원</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="endPrice" className="text-left">
                종료가
              </label>
              <div className="relative flex p-3 border border-grayscale-light rounded-lg outline-none font-normal">
                <input
                  id="endPrice"
                  type="number"
                  className="flex-1 outline-none mr-5"
                  value={endPrice !== 0 ? endPrice : ""}
                  onChange={(e) => {
                    setEndPrice(Number(e.currentTarget.value));
                  }}
                />
                <span className="absolute right-4">원</span>
              </div>
            </div>
          </section>
          <Button
            onClick={() => {}}
            className="hidden my-4 lg:block"
            disabled={isDisabled}
          >
            상품 등록하기
          </Button>
        </form>
      </main>
      <div className="sticky inset-x-0 bottom-0 p-4 bg-white border border-transparent border-t-grayscale-border lg:hidden">
        <Button onClick={() => {}} disabled={isDisabled}>
          상품 등록하기
        </Button>
      </div>
    </>
  );
};

export default AuctionUploadPage;
