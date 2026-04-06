export type MediaType = "IMAGE" | "VIDEO";
export type MediaStatusType = "PROCESSING" | "COMPLETED" | "FAILED";

export interface MediaResType {
  mediaId: number;
  mediaUrl: string;
  thumbnailUrl: string;
  type: MediaType;
}

export interface MediaDetailResType {
  id: number;
  path: string;
  thumbnailPath: string;
  type: MediaType;
  status: MediaStatusType;
  userId: number;
}
