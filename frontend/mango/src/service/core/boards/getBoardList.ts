import authClient from "../../authClient";

export const getBoardList = async () => {
  const response = await authClient.get("/api/v1/boards/history");
  return response.data;
};
