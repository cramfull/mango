package com.mango.auction.chat.service;


import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.request.ChatRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import com.mango.auction.chat.dto.response.ChatResponseDto;
import com.mango.auction.common.dto.CursorPageResponseDto;

public interface ChatMessageService {

    CursorPageResponseDto<ChatHistoryResponseDto> getChatHistory(Long roomId,
        ChatHistoryRequestDto chatHistoryRequestDto);

    ChatResponseDto saveAndConvert(Long auctionId, Long userId, String nickname,
        ChatRequestDto chatRequestDto);

    long getRetrySeconds(Long userId);
}
