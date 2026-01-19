import { setupWorker } from "msw/browser";
import { handlers } from "./handlers/handlers";

// MSW 브라우저 설정
export const worker = setupWorker(...handlers);
