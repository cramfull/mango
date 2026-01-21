package com.mango.core.user.dto.response;

public record CommentWriterResponseDto(
    Long userId,
    String nickname,
    String profileImage
) {

}
