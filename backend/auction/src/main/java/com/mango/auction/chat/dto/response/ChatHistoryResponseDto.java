package com.mango.auction.chat.dto.response;

import java.time.LocalDateTime;

public record ChatHistoryResponseDto(
    Long messageId,
    String nickname,
    String content,
    LocalDateTime createdAt,
    boolean isSeller
) {

}
