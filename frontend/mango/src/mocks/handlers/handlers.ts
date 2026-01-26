import { http, HttpResponse } from "msw";
import { mockUser } from "../data/user";
import { auctionDetail } from "../data/auctionDetail";

// MSW 핸들러
export const handlers = [
  http.get("/api/users", () => {
    return HttpResponse.json(mockUser);
  }),
  http.get("/api/v1/auctions/:auctionId", ({ params }) => {
    const { auctionId } = params;
    console.log(auctionId);

    return HttpResponse.json(auctionDetail);
  }),
];
