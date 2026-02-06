import emptyImagePng from "../assets/thumbnail/emptyImage.png";
import emptyImageSvg from "../assets/thumbnail/emptyImage.svg";

const FALLBACK_IMAGE = emptyImagePng;
export { FALLBACK_IMAGE, emptyImagePng, emptyImageSvg };

/**
 * Normalizes a URL by ensuring it has a protocol (https://)
 * and providing a fallback image if the URL is missing.
 */
export const normalizeUrl = (u?: string | null, fallback: string = FALLBACK_IMAGE) => {
  if (!u) return fallback;
  // http로 시작하거나 /로 시작하는 로컬 경로는 그대로 반환
  if (/^https?:\/\//i.test(u) || u.startsWith("/")) return u;
  return `https://${u}`;
};

/**
 * Handle image load errors by replacing with fallback.
 * Allows passing a custom fallback image URL.
 */
export const handleImgError = (
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  customFallback: string = FALLBACK_IMAGE
) => {
  e.currentTarget.src = customFallback;
};

/**
 * Handle avatar load errors by replacing with default profile icon
 */
export const handleAvatarError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  e.currentTarget.src = "/icons/user/defaultProfile.svg";
};
