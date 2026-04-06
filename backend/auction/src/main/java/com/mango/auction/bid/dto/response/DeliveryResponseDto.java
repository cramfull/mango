package com.mango.auction.bid.dto.response;

import com.mango.auction.bid.entity.Delivery;

public record DeliveryResponseDto (
    Long id,
    String name,
    String phoneNumber,
    String address,
    String addressDetail,
    String zipCode,
    String courier,
    String trackingNumber
) {

    public static DeliveryResponseDto from(Delivery delivery) {
        return new DeliveryResponseDto(
            delivery.getId(),
            delivery.getName(),
            delivery.getPhoneNumber(),
            delivery.getAddress(),
            delivery.getAddressDetail(),
            delivery.getZipcode(),
            delivery.getCourier(),
            delivery.getTrackingNumber()
        );
    }
}
