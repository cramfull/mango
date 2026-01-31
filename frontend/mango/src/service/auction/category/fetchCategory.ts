import type { CategoryResType } from "../../../type/auction/category/categoryType";
import type Response from "../../../type/response";
import client from "../../client";

const getCategories = async () => {
  const response = await client.get<Response<CategoryResType>>(
    "/auction/api/v1/categories",
  );
  return response.data.data;
};

export default getCategories;
