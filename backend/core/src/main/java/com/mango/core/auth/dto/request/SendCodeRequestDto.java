package com.mango.core.auth.dto.request;

import jakarta.validation.constraints.Pattern;

public record SendCodeRequestDto(
    @Pattern(regexp = "^\\d{11}$", message = "휴대폰 번호는 하이픈 없이 11자여야 합니다.")
    String phone) {

}
