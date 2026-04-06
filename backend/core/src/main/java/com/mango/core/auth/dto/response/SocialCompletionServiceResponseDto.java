package com.mango.core.auth.dto.response;

public record SocialCompletionServiceResponseDto(
    String accessToken,
    String refreshToken,
    Long userId,
    String nickname,
    boolean isCreated) {

}
