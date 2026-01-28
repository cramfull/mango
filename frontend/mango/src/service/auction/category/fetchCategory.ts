import type { CategoryResType } from "../../../type/auction/category/categoryType";
import type Response from "../../../type/response";
import authClient from "../../authClient";
// import client from "../../client";

const getCategories = async () => {
  const response = await authClient.get<Response<CategoryResType>>(
    "/auction/api/v1/categories",
  );
  return response.data.data;
};

export default getCategories;
