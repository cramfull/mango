import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Router from "./routes/router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NotificationListener from "./components/notification/NotificationListener";

const queryClient = new QueryClient();

// if (import.meta.env.DEV) {
//   // Vite 엔트리에서 development 환경에서 MSW 실행
//   const { worker } = await import("./mocks/browser");
//   await worker
//     .start({
//       onUnhandledRequest: "bypass",
//       // MSW에 없는 API > 실제 서버로 전달
//       // 개발 중 일부만 mock하기 위함
//     })
//     .then(() => {
//       createRoot(document.getElementById("root")!).render(
//         <StrictMode>
//           <QueryClientProvider client={queryClient}>
//             <Router />
//           </QueryClientProvider>
//         </StrictMode>,
//       );
//     });
// } else {
//   // production 환경에서 워커 없이 실행
//   createRoot(document.getElementById("root")!).render(
//     <StrictMode>
//       <QueryClientProvider client={queryClient}>
//         <Router />
//       </QueryClientProvider>
//     </StrictMode>,
//   );
// }

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <NotificationListener />
      <Router />
    </QueryClientProvider>
  </StrictMode>,
);
