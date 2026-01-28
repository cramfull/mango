package com.mango.core.user.dto.response;

import com.mango.core.user.entity.Address;
import lombok.Builder;

@Builder
public record AddressResponseDto(
    Long id,
    String name,
    String phoneNumber,
    String zipcode,
    String address,
    String addressDetail,
    String alias,
    Boolean isDefault
) {

    public static AddressResponseDto from(Address address) {
        return AddressResponseDto.builder()
            .id(address.getId())
            .name(address.getName())
            .phoneNumber(address.getPhoneNumber())
            .zipcode(address.getZipcode())
            .address(address.getAddress())
            .addressDetail(address.getAddressDetail())
            .alias(address.getAlias())
            .isDefault(address.getIsDefault())
            .build();
    }
}
