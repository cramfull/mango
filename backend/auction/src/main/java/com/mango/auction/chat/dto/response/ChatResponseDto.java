package com.mango.auction.chat.dto.response;

import java.time.LocalDateTime;

public record ChatResponseDto(
    Long messageId,
    Long roomId,
    Long senderId,

    String nickname,
    String content,
    LocalDateTime createdAt,
    boolean isSeller,
    String type,
    String status
) {

}
