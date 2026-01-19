import { http, HttpResponse } from "msw";
import { mockUser } from "../data/user";

// MSW 핸들러
export const handlers = [
  http.get("/api/users", () => {
    return HttpResponse.json(mockUser);
  }),
];
