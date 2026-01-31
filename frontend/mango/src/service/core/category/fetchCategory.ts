import type Response from "../../../type/response";
import authClient from "../../authClient";

export type Category = { id: number; name: string };

const fetchCategories = async () => {
  const res = await authClient.get<Response<Category[]>>(
    "/core/api/v1/categories",
  );
  return res.data.data;
};

export default fetchCategories;
