import authClient from "../../authClient"
import type Response from "../../../type/response"
import type { UserBalanceResType, UserBalanceTransferType } from "../../../type/core/balance/userBalanceResType"

export const getUserBalance = async (cursorId?: number, size: number = 20) => {
    const response = await authClient.get<Response<UserBalanceResType>>(`/core/api/v1/users/balances/history`,
    {
      params: {
        size,
        ...(cursorId !== undefined && { cursorId }),
      },
      withCredentials: true,
    },
    )
    return response.data.data
}

export const postBalanceTransfer = async (amount: number, bankName: string, accountNumber: string) => {
    const response = await authClient.post<Response<UserBalanceTransferType>>(`/auction/api/v1/balances/transferes`,
    {
        amount: amount,
        bankName: bankName,
        accountNumber: accountNumber,
    },
    )
    return response.data.data
}