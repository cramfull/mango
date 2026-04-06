package com.mango.auction.chat.controller;

import com.mango.auction.chat.dto.request.ChatHistoryRequestDto;
import com.mango.auction.chat.dto.response.ChatHistoryResponseDto;
import com.mango.auction.chat.service.ChatMessageService;
import com.mango.auction.common.dto.BaseResponse;
import com.mango.auction.common.dto.CursorPageResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auctions/{auctionId}")
public class ChatMessageController {

    private final ChatMessageService chatMessageService;

    @GetMapping("/chat/history")
    public ResponseEntity<BaseResponse<CursorPageResponseDto<ChatHistoryResponseDto>>> getChatHistory(
        @PathVariable Long auctionId,
        @ModelAttribute ChatHistoryRequestDto chatHistoryRequestDto) {

        CursorPageResponseDto<ChatHistoryResponseDto> cursorPageResponseDto = chatMessageService.getChatHistory(
            auctionId, chatHistoryRequestDto);

        return ResponseEntity.ok(BaseResponse.success("채팅 내역 조회에 성공했습니다.", cursorPageResponseDto));
    }
}
