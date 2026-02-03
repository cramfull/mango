package com.mango.core.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Builder;

@Builder
public record UpdateUserRequestDto(
    @NotBlank(message = "닉네임은 필수입니다.")
    @Pattern(regexp = "^[a-zA-Z0-9가-힣 ]*$", message = "닉네임에는 특수문자를 사용할 수 없습니다.")
    @Size(max = 20, message = "닉네임은 20자 이하여야 합니다.")
    String nickname,

    @Size(max = 100, message = "자기소개는 100자 이하여야 합니다.")
    String description,

    @Positive(message = "프로필 이미지 ID는 양수여야 합니다.")
    Long profileMediaId
) {

}
