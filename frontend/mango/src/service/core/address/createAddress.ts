import type Response from "../../../type/response";
import authClient from "../../authClient";

export type CreateAddressReq = {
  name: string;
  phoneNumber: string;
  zipcode: string;
  address: string;
  addressDetail: string;
  alias: string | null;
  isDefault: boolean;
};

export const createAddress = async (data: CreateAddressReq) => {
  const res = await authClient.post<Response<{ id: number }>>(
    "/core/api/v1/users/addresses",
    data,
  );
  return res.data;
};
