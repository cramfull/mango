package com.mango.core.user.dto.response;

public record PostWriterResponseDto(
    Long userId,
    String nickname,
    String profileImage
) {

}
