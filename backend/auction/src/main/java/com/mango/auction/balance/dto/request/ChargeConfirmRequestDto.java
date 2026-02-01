package com.mango.auction.balance.dto.request;

import java.util.UUID;

public record ChargeConfirmRequestDto (
    UUID orderId,
    String paymentKey,
    Long amount
){

}
