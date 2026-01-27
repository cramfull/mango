package com.mango.auction.chat.repository.query;

import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import java.util.List;

public interface ChatMessageQueryRepository {

    List<ChatHistoryResponseDto> findAllByRoomIdByCursor(Long roomId, Long sellerId,
        ChatHistoryRequestDto chatHistoryRequestDto);
}
