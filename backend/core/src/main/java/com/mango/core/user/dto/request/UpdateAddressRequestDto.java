package com.mango.core.user.dto.request;

import lombok.Builder;

@Builder
public record UpdateAddressRequestDto(
    String name,
    String phoneNumber,
    String zipcode,
    String address,
    String addressDetail,
    String alias,
    Boolean isDefault
) {

}
