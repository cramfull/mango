import type Response from "../../../type/response";
import authClient from "../../authClient";

export const deleteAddress = async (addressId: number) => {
  const res = await authClient.delete<Response<any>>(
    `/core/api/v1/users/addresses/${addressId}`,
  );
  return res.data;
};
