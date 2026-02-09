import type Response from "../../../type/response";
import authClient from "../../authClient";

export type UpdateAddressReq = {
  name?: string | null;
  phoneNumber?: string | null;
  zipcode?: string | null;
  address?: string | null;
  addressDetail?: string | null;
  alias?: string | null;
  isDefault?: boolean;
};

export const updateAddress = async (
  addressId: number,
  data: UpdateAddressReq,
) => {
  const res = await authClient.patch<Response<any>>(
    `/core/api/v1/users/addresses/${addressId}`,
    data,
  );
  return res.data;
};
