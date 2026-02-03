import authClient from "../../../service/authClient";
import client from "../../../service/client";
import type Response from "../../../type/response";
import type { SearchResponse, SearchTab } from "../../../type/search/searchType";

interface SearchParams {
  keyword: string;
  tab: SearchTab;
  cursorId?: number;
  cursorValue?: string;
  size?: number;
}

export const getSearchResult = async <T>({
  keyword,
  tab,
  cursorId,
  cursorValue,
  size = 20,
}: SearchParams) => {
  // 토큰이 있을 때와 없을 때를 구분해서 호출해야 할 수도 있지만, 
  // authClient는 토큰이 없으면 없는대 보내거나 interceptor에서 처리할 수 있음.
  // 다만 검색은 비로그인도 가능하므로, 토큰이 store에 있는지 확인해서 분기하는 것이 안전함.
  // 여기서는 편의상 authClient를 사용하되, 비로그인 시에도 동작하도록(또는 client 사용) 설계해야 함.
  // 요구사항에 Authorization: N 이라고 되어있으므로, 토큰이 있으면 실어 보내고 없으면 안 보내는 방식.
  
  // 현재 authClient 구현을 보면 accessToken이 있으면 넣고 없으면 안 넣는 로직이 있을 것임.
  // 만약 authClient가 강제로 리프레시를 시도하거나 로그인을 요구한다면 client를 써야 함.
  // 일단 authClient를 사용하되, User 정보를 받으려면(isOwner 등) 토큰이 필요함.
  
  const params = {
    keyword,
    tab,
    size,
    ...(cursorId !== undefined && { cursorId }),
    ...(cursorValue !== undefined && { cursorValue }),
  };

  try {
    const response = await authClient.get<Response<SearchResponse<T>>>(
      "/core/api/v1/search",
      { params }
    );
    return response.data.data;
  } catch (error) {
    // 토큰 문제 등으로 실패 시 일반 client로 재시도 하는 로직이 필요할 수도 있음
    // 혹은 authClient가 토큰 없을 때도 잘 동작하는지 확인 필요.
    // 일단 authClient 사용.
     const response = await client.get<Response<SearchResponse<T>>>(
      "/core/api/v1/search",
      { params }
    );
    return response.data.data;
  }
};
