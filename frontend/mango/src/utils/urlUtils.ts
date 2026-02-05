import emptyImagePng from "../assets/thumbnail/emptyImage.png";

const FALLBACK_IMAGE = emptyImagePng;

/**
 * Normalizes a URL by ensuring it has a protocol (https://)
 * and providing a fallback image if the URL is missing.
 */
export const normalizeUrl = (u?: string | null, fallback: string = FALLBACK_IMAGE) => {
  if (!u) return fallback;
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
};
