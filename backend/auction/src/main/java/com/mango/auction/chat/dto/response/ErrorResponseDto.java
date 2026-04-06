package com.mango.auction.chat.dto.response;

import java.time.LocalDateTime;

public record ErrorResponseDto(
    String code,
    String message,
    LocalDateTime timestamp,
    Integer retryAfter
) {

}
