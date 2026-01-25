package com.mango.auction.bid.dto.request;

public record DeliveryUpdateRequestDto (
    String courier,
    String trackingNumber
){
}
