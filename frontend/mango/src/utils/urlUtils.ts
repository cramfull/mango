import emptyImagePng from "../assets/thumbnail/emptyImage.png";

const FALLBACK_IMAGE = emptyImagePng;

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
