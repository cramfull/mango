package com.mango.auction.chat.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatRequestDto(
    @NotBlank(message = "메시지는 필수입니다.")
    @Size(max = 100, message = "메시지는 100자 이내여야 합니다.")
    String content
) {

}
