import type { ChargeConfirmResType, ChargeReadyResType } from "../../../type/auction/balances/chargeResType";
import type Response from "../../../type/response";
import authClient from "../../authClient";

export const postChargeReady = async (amount: number) => {
    const response = await authClient.post<Response<ChargeReadyResType>>("/auction/api/v1/balances/charges", {
        amount: amount,
    });
    return response.data.data;
}

export const postChargeConfirm = async (orderId: string, paymentKey: string, amount: number) => {
    const response = await authClient.post<Response<ChargeConfirmResType>>(`/auction/api/v1/balances/charges/${orderId}`, {
        orderId: orderId,
        paymentKey: paymentKey,
        amount: amount,
    });
    return response.data.data;
}