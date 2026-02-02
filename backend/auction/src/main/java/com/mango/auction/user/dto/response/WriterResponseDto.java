package com.mango.auction.user.dto.response;

public record WriterResponseDto(
    Long userId,
    String nickname,
    String profileImage
) {

}
