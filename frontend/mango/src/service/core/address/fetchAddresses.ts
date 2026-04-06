import type Response from "../../../type/response";
import authClient from "../../authClient";

export type Address = {
  id: number;
  name: string;
  phoneNumber: string;
  zipcode: string;
  address: string;
  addressDetail: string;
  alias: string | null;
  isDefault: boolean;
};

export const getAddresses = async () => {
  const res = await authClient.get<Response<Address[]>>(
    "/core/api/v1/users/addresses",
  );
  return res.data.data;
};
