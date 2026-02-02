interface LinkButtonProps {
  title?: string;
  text?: string;
  url?: string;
  className?: string;
  imgSize?: string;
}

const LinkButton = ({
  title,
  text,
  url,
  className = "",
  imgSize = "",
}: LinkButtonProps) => {
  const handleLinkButton = async () => {
    const shareUrl = url || window.location.href;
    const shareData = {
      title: title || document.title,
      text: text || "",
      url: shareUrl,
    };

    if (!navigator.share) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert("링크가 복사되었습니다.");
      } catch (err) {
        console.error("복사실패", err);
      }
      return;
    }

    try {
      await navigator.share(shareData);
    } catch (err) {
      // 사용자가 취소한 경우도 여기로 옴 (정상)
      console.log("share cancelled or failed", err);
    }
  };

  return (
    <button onClick={handleLinkButton} className={`shrink-0 ${className}`}>
      <img
        src="/icons/common/linkIcon.svg"
        alt="share link"
        className={`${imgSize}`}
      />
    </button>
  );
};

export default LinkButton;
