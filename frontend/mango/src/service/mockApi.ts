import { client } from "./client";

// 기존 axios 호출과 동일하게 진행
export const getMockApi = () => {
  client.get("/users").then((res) => {
    console.log(res.data);
  });
};
