package com.mango.core.auth.dto.response;

public record RefreshServiceResponseDto(
    String accessToken,
    String refreshToken) {

}
