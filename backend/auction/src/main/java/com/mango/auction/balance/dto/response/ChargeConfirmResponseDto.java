package com.mango.auction.balance.dto.response;

import com.mango.auction.balance.entity.Charge;
import com.mango.auction.balance.entity.PaymentStatus;

public record ChargeConfirmResponseDto (
    Long userBalance,
    Long totalAmount,
    PaymentStatus paymentStatus
){

    public static ChargeConfirmResponseDto from(Long userBalance, Charge charge) {
        return new ChargeConfirmResponseDto(
            userBalance,
            charge.getTotalAmount(),
            charge.getPaymentStatus()
        );
    }
}
