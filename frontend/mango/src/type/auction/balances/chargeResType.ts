export interface ChargeReadyResType {
    orderId: string;
    amount: number;
    paymentStatus: string; // READY
}

export interface ChargeConfirmResType {
    userBalance: number;
    totalAmount: number;
    paymentStatus: string; // DONE
}