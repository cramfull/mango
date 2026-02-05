package com.mango.core.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SocialCompletionRequestDto(

    @NotBlank(message = "닉네임은 필수입니다.")
    @Pattern(regexp = "^[a-zA-Z0-9가-힣 ]*$", message = "닉네임에는 특수문자를 사용할 수 없습니다.")
    @Size(max = 20, message = "닉네임은 20자 이하여야 합니다.")
    String nickname,
    @Pattern(regexp = "^[a-zA-Z가-힣 ]*$", message = "이름에는 숫자나 특수문자를 사용할 수 없습니다.")
    @Size(max = 20, message = "이름은 20자 이하여야 합니다.")
    String name,

    @Pattern(regexp = "^\\d{11}$", message = "휴대폰 번호는 하이픈 없이 11자여야 합니다.")
    String phone,

    @Size(min = 5, max = 5, message = "우편번호는 5자여야 합니다.")
    String zipcode,

    @Size(max = 100, message = "주소는 100자 이하여야 합니다.")
    String address,

    @Size(max = 100, message = "상세주소는 100자 이하여야 합니다.")
    String addressDetail/*,
    String email*/) {

}
