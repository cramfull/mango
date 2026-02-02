package com.mango.auction.balance.dto.response;

import com.mango.auction.balance.entity.Charge;
import com.mango.auction.balance.entity.PaymentStatus;
import java.util.UUID;

public record ChargeResponseDto(
    UUID orderId,
    Long amount,
    PaymentStatus paymentStatus
){
    public static ChargeResponseDto from(Charge charge) {
        return new ChargeResponseDto(
            charge.getOrderId(),
            charge.getTotalAmount(),
            charge.getPaymentStatus()
        );
    }
}
