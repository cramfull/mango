package com.mango.auction.chat.dto.request;

import com.mango.auction.chat.constant.ChatSortType;

public record ChatHistoryRequestDto(
    Long cursorId,
    Integer size,
    ChatSortType by
) {

    public ChatHistoryRequestDto {
        if (size == null || size < 10) {
            size = 20;
        }
        if (by == null) {
            by = ChatSortType.UP;
        }
    }
}
