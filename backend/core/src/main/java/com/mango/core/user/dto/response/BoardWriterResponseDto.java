package com.mango.core.user.dto.response;

public record BoardWriterResponseDto(
    Long userId,
    String nickname,
    String profileImage
) {

}
