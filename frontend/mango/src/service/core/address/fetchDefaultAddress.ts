import type Response from "../../../type/response";
import authClient from "../../authClient";
import type { Address } from "./fetchAddresses";

export const getDefaultAddress = async () => {
  const res = await authClient.get<Response<Address>>(
    "/core/api/v1/users/addresses/default",
  );
  return res.data.data;
};
