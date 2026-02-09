package com.mango.core.user.dto.request;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Builder;

@Builder
public record UpdateAddressRequestDto(
    @Pattern(regexp = "^[a-zA-Z가-힣 ]*$", message = "이름에는 숫자나 특수문자를 사용할 수 없습니다.")
    @Size(max = 20, message = "이름은 20자 이하여야 합니다.")
    String name,

    @Pattern(regexp = "^\\d{11}$", message = "휴대폰 번호는 하이픈 없이 11자여야 합니다.")
    String phoneNumber,

    @Size(min = 5, max = 5, message = "우편번호는 5자여야 합니다.")
    String zipcode,

    @Size(max = 100, message = "주소는 100자 이하여야 합니다.")
    String address,

    @Size(max = 100, message = "상세주소는 100자 이하여야 합니다.")
    String addressDetail,

    @Size(max = 10, message = "별칭은 10자 이하여야 합니다.")
    String alias,

    Boolean isDefault
) {

}
