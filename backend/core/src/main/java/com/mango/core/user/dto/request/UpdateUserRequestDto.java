package com.mango.core.user.dto.request;

import lombok.Builder;

@Builder
public record UpdateUserRequestDto(
    String nickname,
    String description,
    Long profileMediaId
) {

}
